package com.campus.safety.service;

import com.campus.safety.dto.NotificationResponse;
import com.campus.safety.entity.Notification;
import com.campus.safety.entity.NotificationType;
import com.campus.safety.entity.Role;
import com.campus.safety.entity.User;
import com.campus.safety.exception.ForbiddenOperationException;
import com.campus.safety.exception.ResourceNotFoundException;
import com.campus.safety.repository.NotificationRepository;
import com.campus.safety.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void notifyUser(User recipient, String title, String message, NotificationType type, Long referenceId) {
        Notification notification = new Notification();
        notification.setRecipient(recipient);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setReferenceId(referenceId);
        notification.setIsRead(false);
        notificationRepository.save(notification);
    }

    @Transactional
    public void notifyRoles(List<Role> roles, String title, String message, NotificationType type, Long referenceId) {
        List<User> recipients = userRepository.findByRoleIn(roles).stream()
                .filter(u -> Boolean.TRUE.equals(u.getEnabled()))
                .toList();
        for (User recipient : recipients) {
            notifyUser(recipient, title, message, type, referenceId);
        }
    }

    public List<NotificationResponse> getUserNotifications(Long userId) {
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByRecipientIdAndIsReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        if (!notification.getRecipient().getId().equals(userId)) {
            throw new ForbiddenOperationException("Cannot modify another user's notification.");
        }
        notification.setIsRead(true);
        return toResponse(notificationRepository.save(notification));
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> notifications = notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId);
        for (Notification n : notifications) {
            if (!Boolean.TRUE.equals(n.getIsRead())) {
                n.setIsRead(true);
            }
        }
        notificationRepository.saveAll(notifications);
    }

    private NotificationResponse toResponse(Notification n) {
        NotificationResponse dto = new NotificationResponse();
        dto.setId(n.getId());
        dto.setTitle(n.getTitle());
        dto.setMessage(n.getMessage());
        dto.setType(n.getType());
        dto.setReferenceId(n.getReferenceId());
        dto.setIsRead(n.getIsRead());
        dto.setCreatedAt(n.getCreatedAt());
        return dto;
    }
}
