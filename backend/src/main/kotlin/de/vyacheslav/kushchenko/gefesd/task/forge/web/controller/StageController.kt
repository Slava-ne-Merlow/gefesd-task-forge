package de.vyacheslav.kushchenko.gefesd.task.forge.web.controller

import de.vyacheslav.kushchenko.gefesd.task.forge.api.StagesApi
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.CreateStageRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.StageDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.UpdateStageRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.service.StageService
import de.vyacheslav.kushchenko.gefesd.task.forge.util.getRequestUser
import de.vyacheslav.kushchenko.gefesd.task.forge.util.ok
import de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation.Authorized
import de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation.ManagerOrAdmin
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import java.util.UUID

@Component
class StageController(
    private val stageService: StageService,
) : StagesApi {
    @ManagerOrAdmin
    override fun createStage(planId: UUID, createStageRequest: CreateStageRequest): ResponseEntity<StageDto> =
        stageService.createStage(planId, createStageRequest, getRequestUser()).ok()

    @ManagerOrAdmin
    override fun deleteStage(stageId: UUID): ResponseEntity<Unit> {
        stageService.deleteStage(stageId, getRequestUser())
        return ResponseEntity.noContent().build()
    }

    @Authorized
    override fun getStages(planId: UUID): ResponseEntity<List<StageDto>> =
        stageService.getStages(planId, getRequestUser()).ok()

    @ManagerOrAdmin
    override fun updateStage(stageId: UUID, updateStageRequest: UpdateStageRequest): ResponseEntity<StageDto> =
        stageService.updateStage(stageId, updateStageRequest, getRequestUser()).ok()
}
