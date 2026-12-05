package com.kaivalam.backend.common.file;

import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.config.AppProperties;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FileStorageService {

    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "image/png", "image/jpeg", "image/webp"
    );
    private static final Map<String, String> EXT_BY_MIME = Map.of(
            "image/png", ".png",
            "image/jpeg", ".jpg",
            "image/webp", ".webp"
    );
    private static final long MAX_BYTES = 5L * 1024 * 1024;

    private final AppProperties appProperties;
    private Path rootLocation;

    @PostConstruct
    void init() {
        this.rootLocation = Paths.get(appProperties.getStorage().getUploadDir()).toAbsolutePath().normalize();
        try {
            Files.createDirectories(rootLocation);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to initialize upload storage directory", e);
        }
    }

    public UploadedFileInfo storeImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Image file cannot be empty.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BadRequestException("Image file exceeds 5 MB limit.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_MIME_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Only PNG, JPEG, and WebP images are permitted.");
        }

        String ext = EXT_BY_MIME.get(contentType.toLowerCase());
        String filename = UUID.randomUUID() + ext;
        Path target = rootLocation.resolve(filename).normalize();
        if (!target.startsWith(rootLocation)) {
            throw new BadRequestException("Invalid file destination.");
        }

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to store image file", e);
        }

        return new UploadedFileInfo(filename, "/api/v1/files/" + filename, contentType, file.getSize());
    }

    public Resource loadAsResource(String filename) {
        if (filename == null || filename.contains("..") || filename.contains("/") || filename.contains("\\")) {
            throw new BadRequestException("Invalid filename.");
        }
        try {
            Path file = rootLocation.resolve(filename).normalize();
            if (!file.startsWith(rootLocation) || !Files.exists(file)) {
                throw new ResourceNotFoundException("File not found: " + filename);
            }
            return new UrlResource(file.toUri());
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("File not found: " + filename);
        }
    }

    public record UploadedFileInfo(String fileId, String url, String mimeType, long sizeBytes) {}
}

