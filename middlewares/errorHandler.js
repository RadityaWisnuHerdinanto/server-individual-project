const errorHandler = (error, req, res, next) => {
    console.log(error);
    
    let status = 500
    let message = 'Internal Server Error'

    if(error.name == 'Level can not be undefined') {
        status = 400
        message = 'Please input level'
    }

    if(error.name == 'Conflict') {
        status = 409
        message = error.message || 'Conflict'
    }

    if (error.name == 'SequelizeValidationError') {
        status = 400
        message = error.errors?.map(e => e.message) || 'Validation error'
    }

    if (error.name == 'SequelizeUniqueConstraintError') {
        status = 400
        message = error.errors?.[0]?.message || 'Unique constraint error';
    }

    if (error.name == 'SequelizeDatabaseError' || error.name == 'SequelizeForeignKeyConstraintError') {
        status = 400
        message = 'Invalid input'
    }

    if (error.name == 'BadRequest') {
        message = 'Please input email or password'
        status = 400
    }

    if (error.name == 'LoginError') {
        message = 'Invalid email or password'
        status = 401
    }

    if (error.name == 'Unauthorized' || error.name == 'JsonWebTokenError') {
        message = 'Please login first'
        status = 401
    }

    if (error.name == 'Forbidden') {
        message = 'You dont have any access'
        status = 403
    }

    if (error.name == 'NotFound') {
        status = 404
        message = `Data not found`
    }

    res.status(status).json({
        message
    })
}

module.exports = errorHandler