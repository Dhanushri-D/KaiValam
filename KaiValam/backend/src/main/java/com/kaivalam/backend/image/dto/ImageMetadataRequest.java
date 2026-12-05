package com.kaivalam.backend.image.dto;

import com.kaivalam.backend.image.model.ImageEntityType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ImageMetadataRequest {

    @NotNull(message = "Entity type is required")
    private ImageEntityType entityType;

    @NotBlank(message = "Entity ID is required")
    @Size(max = 120)
    private String entityId;

    @NotBlank(message = "Image URL is required")
    @Size(max = 500)
    private String imageUrl;

    @Size(max = 60)
    private String storageProvider;

    @Size(max = 180)
    private String storageIdentifier;

    @NotBlank(message = "File name is required")
    @Size(max = 180)
    private String fileName;

    @NotBlank(message = "Alt text is required")
    @Size(max = 240)
    private String altText;

    private boolean primary = true;

    private int displayOrder = 0;
}
