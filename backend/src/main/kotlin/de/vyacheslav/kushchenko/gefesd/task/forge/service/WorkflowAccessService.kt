package de.vyacheslav.kushchenko.gefesd.task.forge.service

import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.enum.UserRole
import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.model.User
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.PlanEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.TaskEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.TaskRepository
import de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base.ForbiddenException
import org.springframework.stereotype.Service

@Service
class WorkflowAccessService(
    private val taskRepository: TaskRepository,
) {
    fun canManage(user: User) = user.role == UserRole.ADMIN || user.role == UserRole.MANAGER

    fun ensureCanManage(user: User) {
        if (!canManage(user)) {
            throw ForbiddenException("Only manager or admin can perform this action")
        }
    }

    fun ensureCanViewPlan(user: User, plan: PlanEntity) {
        if (canManage(user) || plan.createdById == user.id) {
            return
        }

        val userId = user.id ?: throw ForbiddenException()
        if (taskRepository.findAllByPlanId(plan.id).any { it.assigneeId == userId }) {
            return
        }

        throw ForbiddenException("Plan is not visible to current user")
    }

    fun ensureCanViewTask(user: User, task: TaskEntity, plan: PlanEntity) {
        if (canManage(user) || task.assigneeId == user.id || plan.createdById == user.id) {
            return
        }

        throw ForbiddenException("Task is not visible to current user")
    }
}
