package de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation

import org.springframework.security.access.prepost.PreAuthorize

@Target(AnnotationTarget.FUNCTION)
@Retention(AnnotationRetention.RUNTIME)
@PreAuthorize("hasRole('ADMIN') || hasRole('MANAGER') || hasRole('EXECUTOR')")
annotation class Authorized
