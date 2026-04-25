package de.vyacheslav.kushchenko.gefesd.task.forge.web.controller

import de.vyacheslav.kushchenko.gefesd.task.forge.api.NotificationsApi
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.NotificationDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.StatusResponse
import de.vyacheslav.kushchenko.gefesd.task.forge.service.NotificationService
import de.vyacheslav.kushchenko.gefesd.task.forge.util.getRequestUser
import de.vyacheslav.kushchenko.gefesd.task.forge.util.ok
import de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation.Authorized
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import java.util.UUID

@Component
class NotificationController(
    private val notificationService: NotificationService,
) : NotificationsApi {
    @Authorized
    override fun getNotifications(unreadOnly: Boolean?): ResponseEntity<List<NotificationDto>> =
        notificationService.getForUser(getRequestUser().id!!, unreadOnly == true).ok()

    @Authorized
    override fun markAllNotificationsRead(): ResponseEntity<StatusResponse> {
        notificationService.markAllRead(getRequestUser().id!!)
        return StatusResponse("Notifications marked as read").ok()
    }

    @Authorized
    override fun markNotificationRead(notificationId: UUID): ResponseEntity<NotificationDto> =
        notificationService.markRead(notificationId, getRequestUser().id!!).ok()
}
