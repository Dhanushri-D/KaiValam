package com.kaivalam.backend.config.seed;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.cluster.model.Cluster;
import com.kaivalam.backend.cluster.model.ClusterMembership;
import com.kaivalam.backend.cluster.repository.ClusterMembershipRepository;
import com.kaivalam.backend.cluster.repository.ClusterRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.config.AppProperties;
import com.kaivalam.backend.customer.model.CustomerProfile;
import com.kaivalam.backend.customer.repository.CustomerProfileRepository;
import com.kaivalam.backend.image.model.ImageEntityType;
import com.kaivalam.backend.image.service.ImageMetadataService;
import com.kaivalam.backend.supplier.model.SupplierProfile;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import com.kaivalam.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class DemoUserSeeder {

    public static final String ADMIN_DEMO_EMAIL = "admin.demo@kaivalam.test";
    public static final String ARTISAN_DEMO_EMAIL = "artisan.demo@kaivalam.test";
    public static final String ARTISAN_TWO_EMAIL = "kavitha.artisan@kaivalam.test";
    public static final String ARTISAN_THREE_EMAIL = "priya.artisan@kaivalam.test";
    public static final String SUPPLIER_DEMO_EMAIL = "supplier.demo@kaivalam.test";
    public static final String SUPPLIER_TWO_EMAIL = "madurai.beads@kaivalam.test";
    public static final String CUSTOMER_DEMO_EMAIL = "customer.demo@kaivalam.test";
    public static final String CUSTOMER_TWO_EMAIL = "karthik.buyer@kaivalam.test";
    private static final String DEFAULT_DEV_DEMO_PASSWORD = "KaiValam@Demo123";

    private final UserRepository userRepository;
    private final ArtisanProfileRepository artisanProfileRepository;
    private final SupplierProfileRepository supplierProfileRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final ClusterRepository clusterRepository;
    private final ClusterMembershipRepository clusterMembershipRepository;
    private final ImageMetadataService imageMetadataService;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties appProperties;

    public record SeededUsersContext(
            User adminUser,
            Map<String, ArtisanProfile> artisansByCode,
            Map<String, SupplierProfile> suppliersByCode,
            Map<String, CustomerProfile> customersByCode,
            Cluster defaultCluster
    ) {}

    public SeededUsersContext seed() {
        String configuredPw = appProperties.getDemo().getSeed().getPassword();
        String rawDemoPassword = (configuredPw != null && !configuredPw.isBlank())
                ? configuredPw
                : DEFAULT_DEV_DEMO_PASSWORD;

        Cluster cluster = clusterRepository.findByCode(AppConstants.DEFAULT_CLUSTER_CODE)
                .orElseGet(() -> clusterRepository.save(Cluster.builder()
                        .code(AppConstants.DEFAULT_CLUSTER_CODE)
                        .name(AppConstants.DEFAULT_CLUSTER_NAME)
                        .district("Coimbatore")
                        .state("Tamil Nadu")
                        .description("Primary rural women & village artisan manufacturing cluster")
                        .active(true)
                        .build()));

        User adminUser = ensureUser(
                ADMIN_DEMO_EMAIL,
                "+919000001001",
                "KaiValam Demo Admin [Demo Account]",
                Role.ADMIN,
                rawDemoPassword,
                "/images/hero-artisans.jpg"
        );

        Map<String, ArtisanProfile> artisans = new LinkedHashMap<>();
        artisans.put("ART-DEMO-001", ensureArtisan(
                ARTISAN_DEMO_EMAIL, "+919842201001", "Meena Sundaram", "Meena Silk Studio",
                "ART-DEMO-001", "meena-silk-studio", "Thread Bangles",
                List.of("Silk Thread Bangles", "Kundan Setting", "Terracotta Painting"),
                7, "14 Pollachi Road, Kinathukadavu", "Kinathukadavu", "Coimbatore", "Tamil Nadu",
                cluster, "Coimbatore Silk & Terracotta SHG",
                "/images/artisan-profile.jpg",
                "Master silk thread bangle and terracotta craft artisan [Demo Account]",
                rawDemoPassword
        ));
        artisans.put("ART-DEMO-002", ensureArtisan(
                ARTISAN_TWO_EMAIL, "+919842201002", "Kavitha Murugan", "Pollachi Bamboo Weavers",
                "ART-DEMO-002", "pollachi-bamboo-weavers", "Handmade Baskets",
                List.of("Bamboo Weaving", "Natural Cane Baskets", "Home Decor"),
                9, "22 Canal Street, Anaimalai", "Pollachi", "Coimbatore", "Tamil Nadu",
                cluster, "Pollachi Eco Bamboo Cluster",
                "/images/craft-decor-baskets.jpg",
                "Handwoven bamboo storage basket and natural fiber collective [Demo Account]",
                rawDemoPassword
        ));
        artisans.put("ART-DEMO-003", ensureArtisan(
                ARTISAN_THREE_EMAIL, "+919842201003", "Priya Karthikeyan", "Tiruppur Aari Collective",
                "ART-DEMO-003", "tiruppur-aari-collective", "Aari and Embroidery",
                List.of("Bridal Aari Work", "Zardozi Embroidery", "Crochet Florals"),
                6, "85 Avinashi Loom Lane", "Avinashi", "Tiruppur", "Tamil Nadu",
                cluster, "Tiruppur Needlecraft Guild",
                "/images/craft-aari-embroidery.jpg",
                "Bridal Aari embroidery, beaded ornaments, and crochet gifts [Demo Account]",
                rawDemoPassword
        ));

        Map<String, SupplierProfile> suppliers = new LinkedHashMap<>();
        suppliers.put("SUP-DEMO-001", ensureSupplier(
                SUPPLIER_DEMO_EMAIL, "+919842301001", "Kovai Yarn & Silk Depot", "Ramesh Natarajan",
                "SUP-DEMO-001", "88 Oppanakara Street, Town Hall", "Coimbatore", "Coimbatore", "Tamil Nadu",
                List.of("Yarns & Threads", "Woollen Yarn", "Packaging Materials"),
                "Verified bulk distributor of mulberry silk thread cones, woollen yarn skeins, and eco kraft boxes [Demo Account]",
                "/images/supplier-materials-store.jpg",
                rawDemoPassword
        ));
        suppliers.put("SUP-DEMO-002", ensureSupplier(
                SUPPLIER_TWO_EMAIL, "+919842301002", "Madurai Zari & Bead House", "Lakshmi Subramani",
                "SUP-DEMO-002", "19 South Masi Street", "Madurai", "Madurai", "Tamil Nadu",
                List.of("Embroidery Supplies", "Embellishments & Beads", "Clay & Pottery Supplies"),
                "Specialty wholesale partner for gold zari threads, kundan stones, seed beads, and terracotta clay [Demo Account]",
                "/images/craft-materials.jpg",
                rawDemoPassword
        ));

        Map<String, CustomerProfile> customers = new LinkedHashMap<>();
        customers.put("CUST-DEMO-001", ensureCustomer(
                CUSTOMER_DEMO_EMAIL, "+919842401001", "Ananya Krishnan [Demo Account]",
                "CUST-DEMO-001", "42 Besant Avenue, Adyar", "Chennai", "Chennai", "Tamil Nadu",
                "/images/craft-jewellery.jpg",
                rawDemoPassword
        ));
        customers.put("CUST-DEMO-002", ensureCustomer(
                CUSTOMER_TWO_EMAIL, "+919842401002", "Karthik Subramanian [Demo Account]",
                "CUST-DEMO-002", "17 Anna Nagar East", "Madurai", "Madurai", "Tamil Nadu",
                "/images/craft-plates-decor.jpg",
                rawDemoPassword
        ));

        return new SeededUsersContext(adminUser, artisans, suppliers, customers, cluster);
    }

    private User ensureUser(
            String email,
            String phone,
            String fullName,
            Role role,
            String rawPassword,
            String profileImageUrl
    ) {
        return userRepository.findByEmail(email).orElseGet(() -> userRepository.save(User.builder()
                .email(email)
                .phone(phone)
                .fullName(fullName)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .role(role)
                .status(AccountStatus.ACTIVE)
                .emailVerified(true)
                .profileImageUrl(profileImageUrl)
                .preferredLanguage("en")
                .build()));
    }

    private ArtisanProfile ensureArtisan(
            String email,
            String phone,
            String fullName,
            String businessName,
            String artisanCode,
            String slug,
            String category,
            List<String> skills,
            int expYears,
            String address,
            String village,
            String district,
            String state,
            Cluster cluster,
            String groupName,
            String imageUrl,
            String description,
            String rawPassword
    ) {
        User user = ensureUser(email, phone, fullName, Role.ARTISAN, rawPassword, imageUrl);
        ArtisanProfile profile = artisanProfileRepository.findByArtisanCode(artisanCode)
                .or(() -> artisanProfileRepository.findByUserId(user.getId()))
                .orElseGet(() -> artisanProfileRepository.save(ArtisanProfile.builder()
                        .userId(user.getId())
                        .artisanCode(artisanCode)
                        .fullName(fullName)
                        .businessName(businessName)
                        .slug(slug)
                        .storeUrl("kaivalam.in/store/" + slug)
                        .category(category)
                        .skills(skills)
                        .experienceYears(expYears)
                        .address(address)
                        .village(village)
                        .district(district)
                        .state(state)
                        .clusterId(cluster.getId())
                        .groupName(groupName)
                        .paymentMethod("PIECE_RATE")
                        .pieceRateDefault(new BigDecimal("35.00"))
                        .dailyWage(new BigDecimal("450.00"))
                        .profileImageUrl(imageUrl)
                        .logoUrl(imageUrl)
                        .description(description)
                        .storeCategories(List.of(category))
                        .verificationStatus("VERIFIED")
                        .isPublished(true)
                        .rating(4.8)
                        .reviewsCount(2)
                        .activeStatus("ACTIVE")
                        .build()));

        if (clusterMembershipRepository.findByClusterIdAndArtisanProfileId(cluster.getId(), profile.getId()).isEmpty()) {
            clusterMembershipRepository.save(ClusterMembership.builder()
                    .clusterId(cluster.getId())
                    .artisanProfileId(profile.getId())
                    .groupName(groupName)
                    .build());
        }
        String fileName = imageUrl.substring(imageUrl.lastIndexOf('/') + 1);
        imageMetadataService.upsertSeedImage(
                ImageEntityType.ARTISAN,
                profile.getId(),
                imageUrl,
                fileName,
                fullName + " - " + category
        );
        return profile;
    }

    private SupplierProfile ensureSupplier(
            String email,
            String phone,
            String businessName,
            String ownerName,
            String supplierCode,
            String address,
            String villageOrCity,
            String district,
            String state,
            List<String> categories,
            String description,
            String logoUrl,
            String rawPassword
    ) {
        User user = ensureUser(email, phone, ownerName, Role.SUPPLIER, rawPassword, logoUrl);
        SupplierProfile profile = supplierProfileRepository.findBySupplierCode(supplierCode)
                .or(() -> supplierProfileRepository.findByUserId(user.getId()))
                .orElseGet(() -> supplierProfileRepository.save(SupplierProfile.builder()
                        .userId(user.getId())
                        .supplierCode(supplierCode)
                        .businessName(businessName)
                        .ownerName(ownerName)
                        .email(email)
                        .phone(phone)
                        .address(address)
                        .villageOrCity(villageOrCity)
                        .district(district)
                        .state(state)
                        .materialCategories(categories)
                        .businessDescription(description)
                        .logoUrl(logoUrl)
                        .verified(true)
                        .reliabilityScore(4.8)
                        .active(true)
                        .build()));

        String fileName = logoUrl.substring(logoUrl.lastIndexOf('/') + 1);
        imageMetadataService.upsertSeedImage(
                ImageEntityType.SUPPLIER,
                profile.getId(),
                logoUrl,
                fileName,
                businessName + " raw material supplier"
        );
        return profile;
    }

    private CustomerProfile ensureCustomer(
            String email,
            String phone,
            String fullName,
            String customerCode,
            String deliveryAddress,
            String city,
            String district,
            String state,
            String profileImageUrl,
            String rawPassword
    ) {
        User user = ensureUser(email, phone, fullName, Role.CUSTOMER, rawPassword, profileImageUrl);
        CustomerProfile profile = customerProfileRepository.findByUserId(user.getId())
                .orElseGet(() -> customerProfileRepository.save(CustomerProfile.builder()
                        .userId(user.getId())
                        .customerCode(customerCode)
                        .fullName(fullName)
                        .email(email)
                        .phone(phone)
                        .deliveryAddress(deliveryAddress)
                        .city(city)
                        .district(district)
                        .state(state)
                        .profileImageUrl(profileImageUrl)
                        .ordersCount(1)
                        .totalSpent(new BigDecimal("1850.00"))
                        .build()));

        String fileName = profileImageUrl.substring(profileImageUrl.lastIndexOf('/') + 1);
        imageMetadataService.upsertSeedImage(
                ImageEntityType.CUSTOMER,
                profile.getId(),
                profileImageUrl,
                fileName,
                fullName + " customer avatar"
        );
        return profile;
    }
}
