package com.kaivalam.backend.common.file;

import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;

@RestController
@RequestMapping(AppConstants.API_V1 + "/files")
@RequiredArgsConstructor
@Tag(name = "Files", description = "Secure image upload and retrieval")
public class FileController {

    private final FileStorageService fileStorageService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload product, profile, or QC evidence image (PNG/JPEG/WebP, max 5MB)")
    public ApiResponse<FileStorageService.UploadedFileInfo> upload(@RequestParam("file") MultipartFile file) {
        return ApiResponse.ok("Image uploaded", fileStorageService.storeImage(file));
    }

    @GetMapping("/{filename}")
    @Operation(summary = "Serve uploaded image")
    public ResponseEntity<Resource> serve(@PathVariable String filename) {
        Resource resource = fileStorageService.loadAsResource(filename);
        String contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
        try {
            String probed = Files.probeContentType(resource.getFile().toPath());
            if (probed != null) contentType = probed;
        } catch (Exception ignored) {
        }
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=86400")
                .body(resource);
    }
}

