package de.vyacheslav.kushchenko.gefesd.task.forge.service

import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.NotificationDto
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.NotificationEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.NotificationType
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.NotificationRepository
import de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base.ForbiddenException
import de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base.NotFoundException
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
class NotificationService(
    private val notificationRepository: NotificationRepository,
) {
    fun notifyUser(userId: UUID?, title: String, message: String, type: NotificationType) {
        if (userId == null) {
            return
        }

        notificationRepository.save(
            NotificationEntity(
                userId = userId,
                title = title,
                message = message,
                type = type,
            )
        )
    }

    fun notifyUsers(userIds: Collection<UUID>, title: String, message: String, type: NotificationType) {
        userIds.distinct().forEach { notifyUser(it, title, message, type) }
    }

    fun getForUser(userId: UUID, unreadOnly: Boolean): List<NotificationDto> {
        val notifications = if (unreadOnly) {
            notificationRepository.findAllByUserIdAndReadFalseOrderByCreatedAtDesc(userId)
        } else {
            notificationRepository.findAllByUserIdOrderByCreatedAtDesc(userId)
        }

        return notifications.map { it.toDto() }
    }

    @Transactional
    fun markRead(notificationId: UUID, userId: UUID): NotificationDto {
        val notification = notificationRepository.findById(notificationId)
            .orElseThrow { NotFoundException("Notification not found") }

        if (notification.userId != userId) {
            throw ForbiddenException("Notification belongs to another user")
        }

        return notificationRepository.save(notification.copy(read = true)).toDto()
    }

    @Transactional
    fun markAllRead(userId: UUID) {
        notificationRepository.findAllByUserIdAndReadFalseOrderByCreatedAtDesc(userId)
            .map { it.copy(read = true) }
            .also { notificationRepository.saveAll(it) }
    }
}
