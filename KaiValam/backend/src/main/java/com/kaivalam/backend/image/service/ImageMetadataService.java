package com.kaivalam.backend.image.service;

import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.category.repository.ProductCategoryRepository;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ForbiddenException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.config.AppProperties;
import com.kaivalam.backend.customer.repository.CustomerProfileRepository;
import com.kaivalam.backend.image.dto.ImageMetadataRequest;
import com.kaivalam.backend.image.model.ImageEntityType;
import com.kaivalam.backend.image.model.ImageMetadata;
import com.kaivalam.backend.image.repository.ImageMetadataRepository;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ImageMetadataService {

    public static final String DEFAULT_FALLBACK_IMAGE_URL = "/images/craft-bangles-pottery.jpg";

    private final ImageMetadataRepository imageMetadataRepository;
    private final ProductRepository productRepository;
    private final ProductCategoryRepository categoryRepository;
    private final ArtisanProfileRepository artisanProfileRepository;
    private final SupplierProfileRepository supplierProfileRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final UserRepository userRepository;
    private final AppProperties appProperties;

    public List<ImageMetadata> listForEntity(ImageEntityType entityType, String entityId) {
        return imageMetadataRepository.findByEntityTypeAndEntityIdOrderByIsPrimaryDescDisplayOrderAsc(
                entityType,
                entityId
        );
    }

    public ImageMetadata register(ImageMetadataRequest req) {
        UserPrincipal principal = SecurityUtils.requireCurrentUser();
        verifyOwnership(principal, req.getEntityType(), req.getEntityId());

        String normalizedUrl = req.getImageUrl().trim();
        if (!(normalizedUrl.startsWith("/images/")
                || normalizedUrl.startsWith("/api/v1/files/")
                || normalizedUrl.startsWith("https://")
                || normalizedUrl.startsWith("http://"))) {
            throw new BadRequestException("Image URL must be a valid local path or HTTP(S) URL.");
        }

        List<ImageMetadata> existing = listForEntity(req.getEntityType(), req.getEntityId());
        boolean makePrimary = req.isPrimary() || existing.isEmpty();

        if (makePrimary && !existing.isEmpty()) {
            existing.forEach(img -> img.setPrimary(false));
            imageMetadataRepository.saveAll(existing);
        }

        String provider = (req.getStorageProvider() != null && !req.getStorageProvider().isBlank())
                ? req.getStorageProvider().trim()
                : appProperties.getStorage().getProvider();

        ImageMetadata metadata = ImageMetadata.builder()
                .entityType(req.getEntityType())
                .entityId(req.getEntityId().trim())
                .imageUrl(normalizedUrl)
                .storageProvider(provider)
                .storageIdentifier(req.getStorageIdentifier() != null && !req.getStorageIdentifier().isBlank()
                        ? req.getStorageIdentifier().trim()
                        : req.getFileName().trim())
                .fileName(req.getFileName().trim())
                .altText(req.getAltText().trim())
                .isPrimary(makePrimary)
                .displayOrder(req.getDisplayOrder())
                .uploadedByUserId(principal.getId())
                .build();

        ImageMetadata saved = imageMetadataRepository.save(metadata);
        if (saved.isPrimary()) {
            syncPrimaryImageOnEntity(saved.getEntityType(), saved.getEntityId(), saved.getImageUrl());
        }
        return saved;
    }

    public ImageMetadata setPrimary(String imageId) {
        UserPrincipal principal = SecurityUtils.requireCurrentUser();
        ImageMetadata target = imageMetadataRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Image metadata record not found."));

        verifyOwnership(principal, target.getEntityType(), target.getEntityId());

        List<ImageMetadata> siblings = listForEntity(target.getEntityType(), target.getEntityId());
        for (ImageMetadata img : siblings) {
            img.setPrimary(img.getId().equals(imageId));
        }
        imageMetadataRepository.saveAll(siblings);

        target.setPrimary(true);
        syncPrimaryImageOnEntity(target.getEntityType(), target.getEntityId(), target.getImageUrl());
        return target;
    }

    public void delete(String imageId) {
        UserPrincipal principal = SecurityUtils.requireCurrentUser();
        ImageMetadata target = imageMetadataRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Image metadata record not found."));

        verifyOwnership(principal, target.getEntityType(), target.getEntityId());

        ImageEntityType type = target.getEntityType();
        String entityId = target.getEntityId();
        boolean wasPrimary = target.isPrimary();

        imageMetadataRepository.deleteById(imageId);

        if (wasPrimary) {
            List<ImageMetadata> remaining = listForEntity(type, entityId);
            if (!remaining.isEmpty()) {
                ImageMetadata nextPrimary = remaining.get(0);
                nextPrimary.setPrimary(true);
                imageMetadataRepository.save(nextPrimary);
                syncPrimaryImageOnEntity(type, entityId, nextPrimary.getImageUrl());
            } else {
                syncPrimaryImageOnEntity(type, entityId, defaultFallbackFor(type));
            }
        }
    }

    public ImageMetadata upsertSeedImage(
            ImageEntityType entityType,
            String entityId,
            String imageUrl,
            String fileName,
            String altText
    ) {
        return imageMetadataRepository
                .findByEntityTypeAndEntityIdAndImageUrl(entityType, entityId, imageUrl)
                .orElseGet(() -> {
                    boolean hasPrimary = imageMetadataRepository
                            .findFirstByEntityTypeAndEntityIdAndIsPrimaryTrue(entityType, entityId)
                            .isPresent();
                    return imageMetadataRepository.save(ImageMetadata.builder()
                            .entityType(entityType)
                            .entityId(entityId)
                            .imageUrl(imageUrl)
                            .storageProvider(appProperties.getStorage().getProvider())
                            .storageIdentifier("seed:" + fileName)
                            .fileName(fileName)
                            .altText(altText)
                            .isPrimary(!hasPrimary)
                            .displayOrder(hasPrimary ? 1 : 0)
                            .build());
                });
    }

    private void verifyOwnership(UserPrincipal principal, ImageEntityType entityType, String entityId) {
        if (principal.getRole() == Role.ADMIN) {
            return;
        }
        switch (entityType) {
            case PRODUCT -> productRepository.findById(entityId).ifPresentOrElse(product -> {
                artisanProfileRepository.findByUserId(principal.getId())
                        .filter(ap -> ap.getId().equals(product.getArtisanProfileId()))
                        .orElseThrow(() -> new ForbiddenException("You can only manage images for your own products."));
            }, () -> {
                throw new ResourceNotFoundException("Product not found.");
            });
            case ARTISAN -> artisanProfileRepository.findById(entityId).ifPresentOrElse(ap -> {
                if (!principal.getId().equals(ap.getUserId())) {
                    throw new ForbiddenException("You can only update your own artisan profile image.");
                }
            }, () -> {
                throw new ResourceNotFoundException("Artisan profile not found.");
            });
            case SUPPLIER -> supplierProfileRepository.findById(entityId).ifPresentOrElse(sp -> {
                if (!principal.getId().equals(sp.getUserId())) {
                    throw new ForbiddenException("You can only update your own supplier logo.");
                }
            }, () -> {
                throw new ResourceNotFoundException("Supplier profile not found.");
            });
            case CUSTOMER -> customerProfileRepository.findById(entityId).ifPresentOrElse(cp -> {
                if (!principal.getId().equals(cp.getUserId())) {
                    throw new ForbiddenException("You can only update your own profile image.");
                }
            }, () -> {
                throw new ResourceNotFoundException("Customer profile not found.");
            });
            case MATERIAL -> {
                if (principal.getRole() != Role.SUPPLIER) {
                    throw new ForbiddenException("Only admins or suppliers can manage material images.");
                }
            }
            case QUALITY -> {
                if (principal.getRole() != Role.ARTISAN) {
                    throw new ForbiddenException("Only admins or artisans can attach quality images.");
                }
            }
            case CATEGORY, EXHIBITION, GENERAL ->
                    throw new ForbiddenException("Only cluster administrators can manage this image category.");
        }
    }

    private void syncPrimaryImageOnEntity(ImageEntityType entityType, String entityId, String imageUrl) {
        switch (entityType) {
            case PRODUCT -> productRepository.findById(entityId).ifPresent(product -> {
                product.setImageUrl(imageUrl);
                productRepository.save(product);
            });
            case CATEGORY -> categoryRepository.findById(entityId).ifPresent(cat -> {
                cat.setImageUrl(imageUrl);
                categoryRepository.save(cat);
            });
            case ARTISAN -> artisanProfileRepository.findById(entityId).ifPresent(ap -> {
                ap.setProfileImageUrl(imageUrl);
                artisanProfileRepository.save(ap);
                if (ap.getUserId() != null) {
                    userRepository.findById(ap.getUserId()).ifPresent(u -> {
                        u.setProfileImageUrl(imageUrl);
                        userRepository.save(u);
                    });
                }
            });
            case SUPPLIER -> supplierProfileRepository.findById(entityId).ifPresent(sp -> {
                sp.setLogoUrl(imageUrl);
                supplierProfileRepository.save(sp);
                if (sp.getUserId() != null) {
                    userRepository.findById(sp.getUserId()).ifPresent(u -> {
                        u.setProfileImageUrl(imageUrl);
                        userRepository.save(u);
                    });
                }
            });
            case CUSTOMER -> customerProfileRepository.findById(entityId).ifPresent(cp -> {
                cp.setProfileImageUrl(imageUrl);
                customerProfileRepository.save(cp);
                if (cp.getUserId() != null) {
                    userRepository.findById(cp.getUserId()).ifPresent(u -> {
                        u.setProfileImageUrl(imageUrl);
                        userRepository.save(u);
                    });
                }
            });
            default -> {
                // Other entity types read directly from imageMetadata collection
            }
        }
    }

    private String defaultFallbackFor(ImageEntityType entityType) {
        return switch (entityType) {
            case MATERIAL, SUPPLIER -> "/images/craft-materials.jpg";
            case ARTISAN -> "/images/artisan-profile.jpg";
            case CATEGORY, EXHIBITION -> "/images/craft-decor-baskets.jpg";
            default -> DEFAULT_FALLBACK_IMAGE_URL;
        };
    }
}
