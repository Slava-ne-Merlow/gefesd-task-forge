package de.vyacheslav.kushchenko.gefesd.task.forge.service

import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.dao.UserEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.enum.UserRole
import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.repository.UserRepository
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import java.util.UUID

class UserServiceTest {

    private val userRepository = mockk<UserRepository>()
    private val userService = UserService(userRepository)

    @Test
    fun `getUsers returns users filtered by role`() {
        val executors = listOf(
            userEntity(name = "Alice"),
            userEntity(name = "Bob"),
        )
        every { userRepository.findAllByRoleOrderByNameAsc(UserRole.EXECUTOR) } returns executors

        val result = userService.getUsers(UserRole.EXECUTOR)

        assertThat(result).hasSize(2)
        assertThat(result).extracting("role").containsOnly(UserRole.EXECUTOR)
        assertThat(result).extracting("name").containsExactly("Alice", "Bob")
        verify(exactly = 1) { userRepository.findAllByRoleOrderByNameAsc(UserRole.EXECUTOR) }
    }

    private fun userEntity(name: String) = UserEntity(
        id = UUID.randomUUID(),
        email = "${name.lowercase()}@example.com",
        name = name,
        role = UserRole.EXECUTOR,
        password = null,
    )
}
