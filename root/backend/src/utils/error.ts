export class CantCreateResourceError extends Error {
    constructor(message: string = "Couldn't create resource") {
        super(message);
        this.name = "CantCreateResourceError";
    }
}

export class NotFoundError extends Error {
    constructor(message: string = "Resource not found") {
        super(message);
        this.name = "NotFoundError";
    }
}

export class UserNotFoundError extends NotFoundError {
    constructor(message: string = "User not found") {
        super(message);
        this.name = "UserNotFoundError";
    }
}

export class BadDataBaseError extends Error {
    constructor(message: string = "Bad DataBase state") {
        super(message);
        this.name = "BadDataBaseError";
    }
}

export class InvalidUUIDError extends Error {
    constructor(message: string = "Invalid UUID provided") {
        super(message);
        this.name = "InvalidUUIDError";
    }
}