package com.example.hrms.service;

import org.springframework.beans.factory.annotation.Value;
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
import java.util.UUID;

@Service
public class FileStorageService {

    private static final byte[] PDF_MAGIC = {'%', 'P', 'D', 'F', '-'};

    private final Path fileStorageLocation;

    public FileStorageService(@Value("${hrms.upload.dir:./uploads/resumes}") String uploadDir) {
        this.fileStorageLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create the directory where the uploaded files will be stored.", ex);
        }
    }

    /** Allowed resume formats: extension -> expected file signature (magic bytes). */
    private static final java.util.Map<String, byte[]> ALLOWED_SIGNATURES = java.util.Map.of(
            "pdf", PDF_MAGIC,
            "docx", new byte[]{'P', 'K', 0x03, 0x04},                                // ZIP container
            "doc", new byte[]{(byte) 0xD0, (byte) 0xCF, 0x11, (byte) 0xE0}           // OLE2 container
    );

    /**
     * Stores an uploaded resume. Only PDF, DOC and DOCX files are accepted
     * (checked by extension and file signature).
     * Size is limited by spring.servlet.multipart.max-file-size.
     *
     * @return the stored path ("uploads/resumes/&lt;name&gt;"), or null if no file was uploaded
     */
    public String storeFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        String originalFilename = file.getOriginalFilename();
        String extension = getExtension(originalFilename);
        byte[] expectedSignature = ALLOWED_SIGNATURES.get(extension);
        if (expectedSignature == null) {
            throw new IllegalArgumentException("Only PDF, DOC or DOCX resumes are allowed");
        }

        try (InputStream in = file.getInputStream()) {
            byte[] header = in.readNBytes(expectedSignature.length);
            if (!java.util.Arrays.equals(header, expectedSignature)) {
                throw new IllegalArgumentException("Uploaded file content does not match its ." + extension + " extension");
            }
        } catch (IOException ex) {
            throw new RuntimeException("Could not read uploaded file", ex);
        }

        String cleanedFilename = originalFilename.replaceAll("[^a-zA-Z0-9.\\-_]", "_");
        String fileName = UUID.randomUUID() + "_" + cleanedFilename;

        Path targetLocation = this.fileStorageLocation.resolve(fileName).normalize();
        if (!targetLocation.startsWith(this.fileStorageLocation)) {
            throw new IllegalArgumentException("Invalid file name");
        }

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, targetLocation);
            // Path relative to the backend working directory (kept for compatibility with existing records)
            return "uploads/resumes/" + fileName;
        } catch (IOException ex) {
            throw new RuntimeException("Could not store file " + fileName + ". Please try again!", ex);
        }
    }

    public static String getExtension(String filename) {
        if (filename == null) {
            return "";
        }
        int dot = filename.lastIndexOf('.');
        return dot < 0 ? "" : filename.substring(dot + 1).toLowerCase();
    }

    /**
     * Loads a stored resume. Accepts both the bare file name and the
     * "uploads/resumes/&lt;name&gt;" form stored in the database.
     */
    public Resource loadFile(String storedName) {
        if (storedName == null || storedName.isBlank()) {
            throw new IllegalArgumentException("Resume not found");
        }
        String fileName = Paths.get(storedName).getFileName().toString();
        Path filePath = this.fileStorageLocation.resolve(fileName).normalize();
        if (!filePath.startsWith(this.fileStorageLocation) || !Files.isRegularFile(filePath)) {
            throw new IllegalArgumentException("Resume not found");
        }
        try {
            return new UrlResource(filePath.toUri());
        } catch (MalformedURLException ex) {
            throw new IllegalArgumentException("Resume not found");
        }
    }
}
