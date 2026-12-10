package com.kaivalam.backend.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Getter
@Setter
@Configuration
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private String frontendUrl = "http://localhost:5173";
    private Cors cors = new Cors();
    private Jwt jwt = new Jwt();
    private AdminSeed admin = new AdminSeed();
    private DemoSeed demo = new DemoSeed();
    private Storage storage = new Storage();

    @Getter
    @Setter
    public static class Cors {
        private List<String> allowedOrigins = List.of("http://localhost:5173");
    }

    @Getter
    @Setter
    public static class Jwt {
        private String secret = "";
        private long accessExpirationMs = 900_000L;
        private long refreshExpirationMs = 604_800_000L;
        private boolean cookieSecure = false;
        private String cookieSameSite = "Lax";
    }

    @Getter
    @Setter
    public static class AdminSeed {
        private SeedConfig seed = new SeedConfig();

        @Getter
        @Setter
        public static class SeedConfig {
            private boolean enabled = false;
            private String email = "";
            private String password = "";
            private String fullName = "KaiValam Cluster Admin";
            private String phone = "+919000000000";
        }
    }

    @Getter
    @Setter
    public static class DemoSeed {
        private SeedConfig seed = new SeedConfig();

        @Getter
        @Setter
        public static class SeedConfig {
            private boolean enabled = false;
            private boolean requirePassword = false;
            private String password = "";
        }
    }

    @Getter
    @Setter
    public static class Storage {
        private String provider = "LOCAL_STORAGE";
        private String uploadDir = "uploads";
    }
}
