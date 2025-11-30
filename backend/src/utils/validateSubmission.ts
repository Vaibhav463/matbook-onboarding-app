 

type FieldDef = {
  id: string;
  label?: string;
  type: string;
  required?: boolean;
  options?: string[];
  validations?: {
    minLength?: number;
    maxLength?: number;
    regex?: string;
    min?: number;
    max?: number;
    minDate?: string;
    minSelected?: number;
    maxSelected?: number;
  };
};

export function validateSubmission(formSchema: any, payload: Record<string, any>) {
  const fields: FieldDef[] = formSchema.fields ?? [];
  const errors: Record<string, string> = {};

  for (const f of fields) {
    const val = payload[f.id];

  
    if (f.required) {
      const empty =
        val === undefined ||
        val === null ||
        (typeof val === "string" && val.trim() === "") ||
        (Array.isArray(val) && val.length === 0);
      if (empty) {
        errors[f.id] = `${f.label ?? f.id} is required`;
        continue;
      }
    }

    
    switch (f.type) {
      case "text": {
        if (val !== undefined && val !== null) {
          const s = String(val);
          if (f.validations?.minLength && s.length < f.validations.minLength) {
            errors[f.id] = `${f.label ?? f.id} must be at least ${f.validations.minLength} characters`;
          } else if (f.validations?.maxLength && s.length > f.validations.maxLength) {
            errors[f.id] = `${f.label ?? f.id} must be at most ${f.validations.maxLength} characters`;
          } else if (f.validations?.regex) {
            try {
              const re = new RegExp(f.validations.regex);
              if (!re.test(s)) {
                errors[f.id] = `${f.label ?? f.id} is invalid`;
              }
            } catch (e) {
              
              console.warn(`Invalid regex for field ${f.id}:`, f.validations.regex);
            }
          }
        }
        break;
      }

      case "number": {
        if (val !== undefined && val !== null && val !== "") {
          const n = Number(val);
          if (Number.isNaN(n)) {
            errors[f.id] = `${f.label ?? f.id} must be a number`;
          } else {
            if (typeof f.validations?.min === "number" && n < f.validations.min) {
              errors[f.id] = `${f.label ?? f.id} must be >= ${f.validations.min}`;
            } else if (typeof f.validations?.max === "number" && n > f.validations.max) {
              errors[f.id] = `${f.label ?? f.id} must be <= ${f.validations.max}`;
            }
          }
        }
        break;
      }

      case "select": {
        
        if (val !== undefined && f.options && !f.options.includes(val)) {
          errors[f.id] = `${f.label ?? f.id} has an invalid option`;
        }
        break;
      }

      case "multi-select": {
        if (val !== undefined) {
          if (!Array.isArray(val)) {
            errors[f.id] = `${f.label ?? f.id} must be an array`;
          } else {
            const count = val.length;
            if (typeof f.validations?.minSelected === "number" && count < f.validations.minSelected) {
              errors[f.id] = `${f.label ?? f.id} must have at least ${f.validations.minSelected} selections`;
            } else if (typeof f.validations?.maxSelected === "number" && count > f.validations.maxSelected) {
              errors[f.id] = `${f.label ?? f.id} must have at most ${f.validations.maxSelected} selections`;
            }
          }
        }
        break;
      }

      case "date": {
        if (val !== undefined && val !== null && String(val).trim() !== "") {
          const d = new Date(String(val));
          if (isNaN(d.getTime())) {
            errors[f.id] = `${f.label ?? f.id} must be a valid date`;
          } else if (f.validations?.minDate) {
            const min = new Date(f.validations.minDate);
            if (!isNaN(min.getTime()) && d.getTime() < min.getTime()) {
              errors[f.id] = `${f.label ?? f.id} must be on or after ${f.validations.minDate}`;
            }
          }
        }
        break;
      }

      case "textarea": {
        if (val !== undefined && val !== null) {
          const s = String(val);
          if (f.validations?.maxLength && s.length > f.validations.maxLength) {
            errors[f.id] = `${f.label ?? f.id} must be at most ${f.validations.maxLength} characters`;
          }
        }
        break;
      }

      case "switch": {
        
        if (val !== undefined && typeof val !== "boolean") {
          
          if (!(val === "true" || val === "false")) {
            errors[f.id] = `${f.label ?? f.id} must be true or false`;
          }
        }
        break;
      }

      default:
        
        break;
    }
  }

  return errors;
}
