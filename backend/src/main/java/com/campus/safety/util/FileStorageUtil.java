package com.campus.safety.util;

import com.campus.safety.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Component
public class FileStorageUtil {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"
    );

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "jpg", "jpeg", "png", "webp", "gif"
    );

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    @Value("${app.upload.max-size-bytes:307200}")
    private long maxFileSizeBytes;

    public StoredFileResult storeEvidenceImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        if (file.getSize() > maxFileSizeBytes) {
            throw new BadRequestException("Evidence image must not exceed 300 KB.");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Evidence must be a valid image file (JPG, PNG, GIF, or WEBP).");
        }

        String originalName = StringUtils.cleanPath(file.getOriginalFilename() == null ? "evidence.png" : file.getOriginalFilename());
        String extension = "";
        int dotIndex = originalName.lastIndexOf('.');
        if (dotIndex >= 0 && dotIndex < originalName.length() - 1) {
            extension = originalName.substring(dotIndex + 1).toLowerCase();
        }
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("Invalid image file extension. Allowed: jpg, jpeg, png, gif, webp.");
        }

        String storedFileName = UUID.randomUUID() + "." + extension;
        try {
            Path targetDir = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(targetDir);
            Path targetPath = targetDir.resolve(storedFileName);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            return new StoredFileResult(
                    originalName,
                    "/uploads/" + storedFileName,
                    contentType,
                    file.getSize()
            );
        } catch (IOException ex) {
            throw new RuntimeException("Failed to store evidence image.", ex);
        }
    }

    public record StoredFileResult(
            String originalFileName,
            String publicUrlPath,
            String contentType,
            long fileSize
    ) {}
}
