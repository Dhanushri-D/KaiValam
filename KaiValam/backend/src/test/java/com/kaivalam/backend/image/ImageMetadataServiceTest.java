package com.kaivalam.backend.image;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.category.repository.ProductCategoryRepository;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ForbiddenException;
import com.kaivalam.backend.config.AppProperties;
import com.kaivalam.backend.customer.repository.CustomerProfileRepository;
import com.kaivalam.backend.image.dto.ImageMetadataRequest;
import com.kaivalam.backend.image.model.ImageEntityType;
import com.kaivalam.backend.image.model.ImageMetadata;
import com.kaivalam.backend.image.repository.ImageMetadataRepository;
import com.kaivalam.backend.image.service.ImageMetadataService;
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import com.kaivalam.backend.user.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ImageMetadataServiceTest {

    @Mock private ImageMetadataRepository imageMetadataRepository;
    @Mock private ProductRepository productRepository;
    @Mock private ProductCategoryRepository categoryRepository;
    @Mock private ArtisanProfileRepository artisanProfileRepository;
    @Mock private SupplierProfileRepository supplierProfileRepository;
    @Mock private CustomerProfileRepository customerProfileRepository;
    @Mock private UserRepository userRepository;

    private ImageMetadataService service;

    @BeforeEach
    void setUp() {
        AppProperties props = new AppProperties();
        props.getStorage().setProvider("LOCAL_STORAGE");
        service = new ImageMetadataService(
                imageMetadataRepository,
                productRepository,
                categoryRepository,
                artisanProfileRepository,
                supplierProfileRepository,
                customerProfileRepository,
                userRepository,
                props
        );
    }

    @AfterEach
    void clearSecurity() {
        SecurityContextHolder.clearContext();
    }

    private void authenticateAs(String userId, Role role) {
        User u = User.builder()
                .id(userId).email(userId + "@kaivalam.test").phone("+919000000001")
                .fullName("Test User").passwordHash("hash").role(role).status(AccountStatus.ACTIVE).build();
        UserPrincipal principal = new UserPrincipal(u);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));
    }

    @Test
    void registerPrimaryImageSyncsProductImageUrl() {
        authenticateAs("u-art-1", Role.ARTISAN);
        Product product = Product.builder().id("prd-1").artisanProfileId("art-1").name("Thread Bangles").build();
        ArtisanProfile profile = ArtisanProfile.builder().id("art-1").userId("u-art-1").build();

        when(productRepository.findById("prd-1")).thenReturn(Optional.of(product));
        when(artisanProfileRepository.findByUserId("u-art-1")).thenReturn(Optional.of(profile));
        when(imageMetadataRepository.findByEntityTypeAndEntityIdOrderByIsPrimaryDescDisplayOrderAsc(
                ImageEntityType.PRODUCT, "prd-1")).thenReturn(List.of());
        when(imageMetadataRepository.save(any(ImageMetadata.class))).thenAnswer(inv -> {
            ImageMetadata m = inv.getArgument(0);
            m.setId("img-1");
            return m;
        });

        ImageMetadataRequest req = new ImageMetadataRequest();
        req.setEntityType(ImageEntityType.PRODUCT);
        req.setEntityId("prd-1");
        req.setImageUrl("/images/craft-bangles-pottery.jpg");
        req.setFileName("craft-bangles-pottery.jpg");
        req.setAltText("Handmade silk thread bangles");
        req.setPrimary(true);

        ImageMetadata saved = service.register(req);
        assertThat(saved.getId()).isEqualTo("img-1");
        assertThat(saved.getStorageProvider()).isEqualTo("LOCAL_STORAGE");
        assertThat(product.getImageUrl()).isEqualTo("/images/craft-bangles-pottery.jpg");
        verify(productRepository).save(product);
    }

    @Test
    void rejectsOtherArtisanAttachingImageToForeignProduct() {
        authenticateAs("u-art-other", Role.ARTISAN);
        Product product = Product.builder().id("prd-1").artisanProfileId("art-1").name("Thread Bangles").build();
        ArtisanProfile other = ArtisanProfile.builder().id("art-2").userId("u-art-other").build();

        when(productRepository.findById("prd-1")).thenReturn(Optional.of(product));
        when(artisanProfileRepository.findByUserId("u-art-other")).thenReturn(Optional.of(other));

        ImageMetadataRequest req = new ImageMetadataRequest();
        req.setEntityType(ImageEntityType.PRODUCT);
        req.setEntityId("prd-1");
        req.setImageUrl("/images/craft-bangles-pottery.jpg");
        req.setFileName("craft-bangles-pottery.jpg");
        req.setAltText("Unauthorized edit");

        assertThatThrownBy(() -> service.register(req))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void deletingPrimaryImagePromotesRemainingOrFallbackImage() {
        authenticateAs("admin-1", Role.ADMIN);
        ImageMetadata primary = ImageMetadata.builder()
                .id("img-1").entityType(ImageEntityType.PRODUCT).entityId("prd-1")
                .imageUrl("/images/craft-aari-embroidery.jpg").isPrimary(true).build();
        Product product = Product.builder().id("prd-1").imageUrl("/images/craft-aari-embroidery.jpg").build();

        when(imageMetadataRepository.findById("img-1")).thenReturn(Optional.of(primary));
        when(imageMetadataRepository.findByEntityTypeAndEntityIdOrderByIsPrimaryDescDisplayOrderAsc(
                ImageEntityType.PRODUCT, "prd-1")).thenReturn(List.of());
        when(productRepository.findById("prd-1")).thenReturn(Optional.of(product));

        service.delete("img-1");

        verify(imageMetadataRepository).deleteById("img-1");
        assertThat(product.getImageUrl()).isEqualTo(ImageMetadataService.DEFAULT_FALLBACK_IMAGE_URL);
        verify(productRepository).save(product);
    }

    @Test
    void rejectsJavascriptOrMalformedImageUrl() {
        authenticateAs("admin-1", Role.ADMIN);
        ImageMetadataRequest req = new ImageMetadataRequest();
        req.setEntityType(ImageEntityType.CATEGORY);
        req.setEntityId("cat-1");
        req.setImageUrl("javascript:alert(1)");
        req.setFileName("bad.jpg");
        req.setAltText("Bad URL");

        assertThatThrownBy(() -> service.register(req))
                .isInstanceOf(BadRequestException.class);
    }
}
