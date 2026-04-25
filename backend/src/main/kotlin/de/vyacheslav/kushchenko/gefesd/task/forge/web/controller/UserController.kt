package de.vyacheslav.kushchenko.gefesd.task.forge.web.controller

import de.vyacheslav.kushchenko.gefesd.task.forge.api.UsersApi
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.Role
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.UserDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.UserUpdateRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.enum.UserRole
import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.model.toDto
import de.vyacheslav.kushchenko.gefesd.task.forge.service.UserService
import de.vyacheslav.kushchenko.gefesd.task.forge.util.getRequestUser
import de.vyacheslav.kushchenko.gefesd.task.forge.util.ok
import de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation.Authorized
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component

@Component
class UserController(
    private val userService: UserService,
) : UsersApi {
    @Authorized
    override fun getUsers(role: Role?): ResponseEntity<List<UserDto>> =
        userService.getUsers(role?.let { UserRole.valueOf(it.name) }).map { it.toDto() }.ok()

    @Authorized
    override fun getMe(): ResponseEntity<UserDto> = getRequestUser().toDto().ok()

    @Authorized
    override fun updateMe(userUpdateRequest: UserUpdateRequest): ResponseEntity<UserDto> =
        userService.update(getRequestUser().id!!, userUpdateRequest).toDto().ok()
}
