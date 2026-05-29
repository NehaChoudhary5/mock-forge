export function generateMock(schema: any, components?: any): any {
  if (!schema) return null;

  // 🔥 resolve $ref
  if (schema.$ref) {
    const refPath = schema.$ref.replace("#/components/schemas/", "");
    const resolved = components?.schemas?.[refPath];
    return generateMock(resolved, components);
  }

  // array
  if (schema.type === "array") {
    return [generateMock(schema.items, components)];
  }

  // object
  if (schema.type === "object") {
    const obj: any = {};
    const props = schema.properties || {};

    for (const key of Object.keys(props)) {
      obj[key] = generateMock(props[key], components);
    }

    return obj;
  }

  // primitives
  switch (schema.type) {
    case "string":
      return `str_${Math.random().toString(36).substring(2, 6)}`;

    case "number":
    case "integer":
      return Math.floor(Math.random() * 1000);

    case "boolean":
      return Math.random() > 0.5;

    default:
      return null;
  }
}