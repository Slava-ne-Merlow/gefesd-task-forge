package de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base

import de.vyacheslav.kushchenko.gefesd.task.forge.web.response.WebErrorException

class ConflictException(message: String = "Conflict") : WebErrorException(message, 409)