package de.vyacheslav.kushchenko.gefesd.task.forge.util

import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.model.User
import org.springframework.security.core.context.SecurityContextHolder

fun getRequestUser(): User {
    val authentication = SecurityContextHolder.getContext().authentication
    return authentication.principal as User
}
