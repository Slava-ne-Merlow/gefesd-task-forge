package de.vyacheslav.kushchenko.gefesd.task.forge.service

import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.DashboardSummaryDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TeamWorkloadDto
import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.enum.UserRole
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.PlanStatus
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.TaskStatus
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.PlanRepository
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.TaskRepository
import org.springframework.stereotype.Service
import java.math.BigDecimal
import java.time.LocalDate

@Service
class AnalyticsService(
    private val planRepository: PlanRepository,
    private val taskRepository: TaskRepository,
    private val userService: UserService,
) {
    fun getDashboardSummary(): DashboardSummaryDto {
        val plans = planRepository.findAll()
        val tasks = taskRepository.findAll()
        val today = LocalDate.now()

        return DashboardSummaryDto(
            totalPlans = plans.size,
            activePlans = plans.count { it.status == PlanStatus.ACTIVE },
            completedPlans = plans.count { it.status == PlanStatus.COMPLETED },
            overdueTasks = tasks.count {
                val deadline = it.deadline
                deadline != null && deadline.isBefore(today) && it.status != TaskStatus.DONE
            },
            totalTasks = tasks.size,
            completedTasks = tasks.count { it.status == TaskStatus.DONE },
            plannedHours = tasks.fold(BigDecimal.ZERO) { sum, task -> sum + task.estimatedHours },
            spentHours = tasks.fold(BigDecimal.ZERO) { sum, task -> sum + task.spentHours },
        )
    }

    fun getTeamWorkload(): List<TeamWorkloadDto> {
        val users = userService.getUsers(null).filter { it.role != UserRole.ADMIN }
        val tasksByAssignee = taskRepository.findAllByAssigneeIdIn(users.mapNotNull { it.id })
            .groupBy { it.assigneeId }
        val today = LocalDate.now()

        return users.map { user ->
            val tasks = tasksByAssignee[user.id].orEmpty()
            TeamWorkloadDto(
                userId = user.id!!,
                userName = user.name,
                assignedTasks = tasks.size,
                completedTasks = tasks.count { it.status == TaskStatus.DONE },
                overdueTasks = tasks.count {
                    val deadline = it.deadline
                    deadline != null && deadline.isBefore(today) && it.status != TaskStatus.DONE
                },
                plannedHours = tasks.fold(BigDecimal.ZERO) { sum, task -> sum + task.estimatedHours },
                spentHours = tasks.fold(BigDecimal.ZERO) { sum, task -> sum + task.spentHours },
            )
        }
    }
}
