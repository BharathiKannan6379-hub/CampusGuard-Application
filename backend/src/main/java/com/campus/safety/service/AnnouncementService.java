package com.campus.safety.service;

import com.campus.safety.dto.AnnouncementRequest;
import com.campus.safety.dto.AnnouncementResponse;
import com.campus.safety.entity.Announcement;
import com.campus.safety.entity.AnnouncementPriority;
import com.campus.safety.entity.NotificationType;
import com.campus.safety.entity.Role;
import com.campus.safety.entity.User;
import com.campus.safety.exception.ResourceNotFoundException;
import com.campus.safety.repository.AnnouncementRepository;
import com.campus.safety.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public AnnouncementService(
            AnnouncementRepository announcementRepository,
            UserRepository userRepository,
            NotificationService notificationService) {
        this.announcementRepository = announcementRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    public List<AnnouncementResponse> getAllAnnouncements() {
        return announcementRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public AnnouncementResponse createAnnouncement(AnnouncementRequest request, Long adminId) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Administrator account not found."));

        Announcement announcement = new Announcement();
        announcement.setTitle(request.getTitle().trim());
        announcement.setContent(request.getContent().trim());
        announcement.setPriority(request.getPriority() != null ? request.getPriority() : AnnouncementPriority.NORMAL);
        announcement.setCreatedBy(admin);

        Announcement saved = announcementRepository.save(announcement);

        notificationService.notifyRoles(
                List.of(Role.STUDENT, Role.STAFF),
                "New Safety Announcement: " + saved.getTitle(),
                saved.getPriority() == AnnouncementPriority.URGENT
                        ? "[URGENT] " + saved.getTitle()
                        : saved.getTitle(),
                NotificationType.ANNOUNCEMENT,
                saved.getId()
        );

        return toResponse(saved);
    }

    @Transactional
    public AnnouncementResponse updateAnnouncement(Long id, AnnouncementRequest request) {
        Announcement announcement = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found."));

        announcement.setTitle(request.getTitle().trim());
        announcement.setContent(request.getContent().trim());
        if (request.getPriority() != null) {
            announcement.setPriority(request.getPriority());
        }

        return toResponse(announcementRepository.save(announcement));
    }

    @Transactional
    public void deleteAnnouncement(Long id) {
        Announcement announcement = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found."));
        announcementRepository.delete(announcement);
    }

    private AnnouncementResponse toResponse(Announcement a) {
        AnnouncementResponse dto = new AnnouncementResponse();
        dto.setId(a.getId());
        dto.setTitle(a.getTitle());
        dto.setContent(a.getContent());
        dto.setPriority(a.getPriority());
        dto.setCreatedByName(a.getCreatedBy().getFullName());
        dto.setCreatedAt(a.getCreatedAt());
        dto.setUpdatedAt(a.getUpdatedAt());
        return dto;
    }
}
