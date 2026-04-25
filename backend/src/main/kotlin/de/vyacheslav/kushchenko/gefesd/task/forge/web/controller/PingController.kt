package de.vyacheslav.kushchenko.gefesd.task.forge.web.controller

import de.vyacheslav.kushchenko.gefesd.task.forge.api.PingApi
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.StatusResponse
import de.vyacheslav.kushchenko.gefesd.task.forge.util.ok
import org.springframework.stereotype.Component

@Component
class PingController : PingApi {

    override fun ping() = StatusResponse("ok").ok()

}
