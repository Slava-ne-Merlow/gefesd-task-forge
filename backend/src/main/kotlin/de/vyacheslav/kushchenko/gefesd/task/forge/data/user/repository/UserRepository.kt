package de.vyacheslav.kushchenko.gefesd.task.forge.data.user.repository

import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.dao.UserEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.enum.UserRole
import org.springframework.data.jpa.repository.JpaRepository
import java.util.*

interface UserRepository : JpaRepository<UserEntity, UUID> {

    fun findAllByOrderByNameAsc(): List<UserEntity>

    fun findAllByRoleOrderByNameAsc(role: UserRole): List<UserEntity>

    fun findAllByRoleInOrderByNameAsc(roles: Collection<UserRole>): List<UserEntity>

    fun findByEmail(username: String): Optional<UserEntity>

    fun existsByEmail(username: String): Boolean

}
