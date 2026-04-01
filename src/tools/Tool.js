export class Tool {
  constructor({ name, description, inputSchema, execute }) {
    this.name = name;
    this.description = description;
    this.inputSchema = inputSchema;
    this.execute = execute;
  }

  static create(config) { return new Tool(config); }
}
