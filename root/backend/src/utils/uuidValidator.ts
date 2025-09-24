function isValidUUID(uuid: string): boolean  {
    return uuid.match('[0-9a-zA-Z]{8}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{12}')?.length == 1
}

export default isValidUUID