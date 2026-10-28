const severityPattern = '(error|warning|info|hint)';
const primitiveCallbackTypes = new Set([
  'Integer', 'Double', 'undefined', 'void', 'var', 'JSON', 'ScriptObject',
  'NotUndefined', 'bool', 'Object', 'Number', 'AudioData', 'int', 'double', 'float', 'obj', 'event'
]);

function issue(path, message, severity = 'error') {
  return { path, message, severity };
}

function validateCallbackTypes(signature, path, apiReference) {
  if (!signature || signature.startsWith('JSON{')) return [];

  const allowedTypes = new Set([
    ...Object.keys(apiReference.classes || {}),
    ...primitiveCallbackTypes
  ]);
  const types = signature.split(',').map((type) => type.trim()).filter(Boolean);
  const issues = [];

  for (const type of types) {
    const baseType = type.endsWith('?') ? type.slice(0, -1) : type;
    if (baseType.startsWith('MetaObjects::')) continue;
    if (!allowedTypes.has(baseType)) {
      issues.push(issue(path, `Unknown callback type: ${baseType}.`));
    }
  }

  return issues;
}

function validateCheck(check, path, apiReference) {
  const issues = [];

  if (typeof check !== 'string' || check.length === 0) {
    return [issue(path, 'Check must be a non-empty string.')];
  }

  const hasSeverityOverride = check.includes('$?');
  if (hasSeverityOverride) {
    const pattern = new RegExp(`\\$\\?${severityPattern}\\$:`);
    if (!pattern.test(check)) {
      issues.push(issue(path, 'Invalid severity override. Use $?warning$:Message or another documented severity.'));
    }
  }

  const questionMarks = [...check].filter((character) => character === '?').length;
  const conditionalRealtime = /^CallbackArgCheck\.Realtime\?[^()]+\(.*\)$/.test(check);
  const optionalCallbackType = /^CallbackArgCheck\.(?:Function|Inline|Realtime)(?:\?[^()]+)?\([^)]*\b[^,()]+\?\)$/.test(check);
  if (questionMarks > 0 && !hasSeverityOverride && !conditionalRealtime && !optionalCallbackType) {
    issues.push(issue(path, 'Unsupported question-mark syntax.'));
  }

  const base = check.split('$?')[0];
  const known = [
    'RangeCheck.',
    'CallbackArgCheck.',
    'RuntimeIdCheck.',
    'ObjectType.',
    'StringValidator.',
    'GraphicsCheck.',
    'Conditional.',
    'MethodTouched.',
    'Deprecated.'
  ];

  if (!known.some((prefix) => base.startsWith(prefix))) {
    issues.push(issue(path, `Unknown check type in ${check}.`));
    return issues;
  }

  if (base.startsWith('RangeCheck.')) {
    const argument = base.slice('RangeCheck.'.length);
    try {
      const value = JSON.parse(argument);
      if (value === null || Array.isArray(value) || typeof value !== 'object') {
        issues.push(issue(path, 'RangeCheck argument must be a JSON object.'));
      } else if (value.min !== undefined && value.max !== undefined &&
                 typeof value.min === 'number' && typeof value.max === 'number' &&
                 value.min > value.max) {
        issues.push(issue(path, 'RangeCheck min must not be greater than max.'));
      }
    } catch {
      issues.push(issue(path, 'RangeCheck argument must contain valid JSON.'));
    }
  }

  if (base.startsWith('CallbackArgCheck.Realtime?') && !conditionalRealtime) {
    issues.push(issue(path, 'Conditional realtime checks must use Realtime?argumentId(...).'));
  }

  if (base.startsWith('CallbackArgCheck.')) {
    const signatureStart = base.indexOf('(');
    const signatureEnd = base.lastIndexOf(')');
    if (signatureStart >= 0 && signatureEnd > signatureStart) {
      const signature = base.slice(signatureStart + 1, signatureEnd).trim();
      issues.push(...validateCallbackTypes(signature, path, apiReference));
      const types = signature ? signature.split(',').map((type) => type.trim()) : [];
      let optionalSeen = false;
      for (const type of types) {
        const isOptional = type.endsWith('?');
        if (isOptional) optionalSeen = true;
        else if (optionalSeen) {
          issues.push(issue(path, 'Optional callback arguments must be trailing.'));
          break;
        }
        if (isOptional && type.length === 1) {
          issues.push(issue(path, 'An optional callback argument must include a type before ?.'));
        }
      }
    }
  }

  return issues;
}

export function validateConstraints(constraints, apiReference) {
  const issues = [];

  if (constraints === null || Array.isArray(constraints) || typeof constraints !== 'object') {
    return [issue('$', 'The constraints root must be an object.')];
  }

  const classes = apiReference.classes || {};

  for (const [className, methods] of Object.entries(constraints)) {
    const apiClass = classes[className];
    if (!apiClass) {
      issues.push(issue(className, `Unknown API class: ${className}.`));
      continue;
    }

    if (methods === null || Array.isArray(methods) || typeof methods !== 'object') {
      issues.push(issue(className, 'Class value must be an object.'));
      continue;
    }

    for (const [methodName, argumentsObject] of Object.entries(methods)) {
      const apiMethod = apiClass.methods?.[methodName];
      const methodPath = `${className}.${methodName}`;
      if (!apiMethod) {
        issues.push(issue(methodPath, `Unknown API method: ${methodName}.`));
        continue;
      }

      const apiArguments = new Set((apiMethod.parameters || []).map((parameter) => parameter.name));
      for (const [argumentName, checks] of Object.entries(argumentsObject)) {
        const argumentPath = `${methodPath}.${argumentName}`;
        if (argumentName !== 'this' && !apiArguments.has(argumentName)) {
          issues.push(issue(argumentPath, `Unknown parameter. API parameters: ${[...apiArguments].join(', ') || 'none'}.`));
        }

        if (!Array.isArray(checks)) {
          issues.push(issue(argumentPath, 'Checks must be an array.'));
          continue;
        }

        checks.forEach((check, index) => {
          issues.push(...validateCheck(check, `${argumentPath}[${index}]`, apiReference));
        });
      }
    }
  }

  return issues;
}
