const state = {
  constraints: {},
  apiReference: null,
  className: null,
  methodName: null,
  argumentName: null,
  rawMode: false,
  guide: null
};

const checkTypes = [
  'RangeCheck',
  'CallbackArgCheck',
  'RuntimeIdCheck',
  'ObjectType',
  'StringValidator',
  'GraphicsCheck',
  'Conditional',
  'MethodTouched',
  'Deprecated'
];

const runtimeTargets = ['DspNetwork', 'ScriptComponent', 'ScriptComponentProperty', 'CurveEq', 'ExternalDataHolder', 'Expansions', 'Modulator'];
const objectTypes = ['Array', 'Broadcaster', 'Buffer', 'ContainerChild', 'FFT', 'File', 'JSON', 'MessageHolder', 'Path', 'Sample', 'ScriptLookAndFeel', 'ScriptPanel', 'SlotFX', 'String', 'Table'];
const graphicsChecks = ['Area', 'Point', 'ValidColour', 'ColourSet', 'FontSet', 'ValidJustification'];

const elements = {
  treeSearch: document.querySelector('#treeSearch'),
  diagnosticOnly: document.querySelector('#diagnosticOnly'),
  expandAllButton: document.querySelector('#expandAllButton'),
  collapseAllButton: document.querySelector('#collapseAllButton'),
  apiTree: document.querySelector('#apiTree'),
  apiInfo: document.querySelector('#apiInfo'),
  selectionTitle: document.querySelector('#selectionTitle'),
  checks: document.querySelector('#checks'),
  checkTypeSelect: document.querySelector('#checkTypeSelect'),
  checkHelpButton: document.querySelector('#checkHelpButton'),
  checkForm: document.querySelector('#checkForm'),
  rawModeButton: document.querySelector('#rawModeButton'),
  message: document.querySelector('#message'),
  validationOutput: document.querySelector('#validationOutput'),
  validateButton: document.querySelector('#validateButton'),
  saveButton: document.querySelector('#saveButton'),
  addButton: document.querySelector('#addButton'),
  clearBuilderButton: document.querySelector('#clearBuilderButton'),
  deleteButton: document.querySelector('#deleteButton'),
  helpDialog: document.querySelector('#helpDialog'),
  helpTitle: document.querySelector('#helpTitle'),
  guideHtml: document.querySelector('#guideHtml')
};

function selectedChecks() {
  return state.constraints[state.className]?.[state.methodName]?.[state.argumentName] || [];
}

function mutableSelectedChecks() {
  state.constraints[state.className] ||= {};
  state.constraints[state.className][state.methodName] ||= {};
  state.constraints[state.className][state.methodName][state.argumentName] ||= [];
  return state.constraints[state.className][state.methodName][state.argumentName];
}

function setMessage(text, isError = false) {
  elements.message.textContent = text;
  elements.message.className = `message${isError ? ' error' : ''}`;
}

function updateSelect(select, values, selected) {
  select.replaceChildren(...values.map((entry) => {
    const [value, label] = Array.isArray(entry) ? entry : [entry, entry];
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    option.selected = value === selected;
    return option;
  }));
}

function makeField(labelText, key, type = 'text', value = '') {
  const label = document.createElement('label');
  label.className = 'formField';
  label.textContent = labelText;
  const input = document.createElement(type === 'textarea' ? 'textarea' : 'input');
  input.dataset.field = key;
  if (type === 'checkbox') {
    input.type = 'checkbox';
    input.checked = Boolean(value);
    label.classList.add('checkboxField');
    label.prepend(input);
  } else {
    input.type = type;
    input.value = value;
    label.append(input);
  }
  return label;
}

function makeSelect(labelText, key, options, value) {
  const label = document.createElement('label');
  label.className = 'formField';
  label.textContent = labelText;
  const select = document.createElement('select');
  select.dataset.field = key;
  options.forEach(([optionValue, optionLabel]) => {
    const option = document.createElement('option');
    option.value = optionValue;
    option.textContent = optionLabel || optionValue;
    option.selected = optionValue === value;
    select.append(option);
  });
  label.append(select);
  return label;
}

function fieldValue(key) {
  const field = elements.checkForm.querySelector(`[data-field="${key}"]`);
  if (!field) return '';
  return field.type === 'checkbox' ? field.checked : field.value.trim();
}

function renderBuilder() {
  const type = elements.checkTypeSelect.value;
  elements.checkForm.replaceChildren();
  elements.rawModeButton.textContent = state.rawMode ? 'Guided form' : 'Raw syntax';

  if (state.rawMode) {
    elements.checkForm.append(makeField('Normalized check', 'raw', 'text'));
    return;
  }

  if (type === 'RangeCheck') {
    elements.checkForm.append(
      makeField('Minimum (optional)', 'min'),
      makeField('Maximum (optional)', 'max'),
      makeSelect('Endpoint behavior', 'inclusive', [['true', 'Inclusive'], ['false', 'Exclusive']], 'true'),
      makeSelect('Clamping behavior', 'clamps', [['', 'Unspecified'], ['true', 'Clamps'], ['false', 'Does not clamp']], '')
    );
  } else if (type === 'CallbackArgCheck') {
    elements.checkForm.append(
      makeSelect('Mode', 'mode', [['Function'], ['Inline'], ['Realtime']], 'Function'),
      makeField('Callback argument types, comma-separated', 'signature'),
      makeField('Conditional parameter (optional)', 'condition'),
      makeField('Predefined JSON argument schema (optional)', 'jsonSchema', 'textarea')
    );
  } else if (type === 'RuntimeIdCheck') {
    elements.checkForm.append(makeSelect('Target', 'target', runtimeTargets.map((value) => [value]), runtimeTargets[0]));
  } else if (type === 'ObjectType') {
    elements.checkForm.append(makeSelect('Object type', 'type', objectTypes.map((value) => [value]), 'Array'));
  } else if (type === 'StringValidator') {
    elements.checkForm.append(
      makeSelect('Validator', 'validator', [['ValidVariableId'], ['Option']], 'ValidVariableId'),
      makeField('Option values, comma-separated', 'options')
    );
  } else if (type === 'GraphicsCheck') {
    elements.checkForm.append(makeSelect('Graphics check', 'check', graphicsChecks.map((value) => [value]), 'Area'));
  } else if (type === 'Conditional') {
    elements.checkForm.append(makeField('Controlling parameter', 'parameter'));
  } else if (type === 'MethodTouched') {
    elements.checkForm.append(
      makeField('Required method, or leave empty for reset', 'method'),
      makeField('Reset tracker', 'reset', 'checkbox')
    );
  } else if (type === 'Deprecated') {
    elements.checkForm.append(
      makeField('Replacement method', 'replacement'),
      makeSelect('Severity', 'severity', [['', 'No override'], ['warning'], ['hint'], ['info'], ['error']], ''),
      makeField('Message (optional)', 'message'),
      makeField('Hint (optional)', 'hint')
    );
  }
}

function buildCheck() {
  if (state.rawMode) return fieldValue('raw');
  const type = elements.checkTypeSelect.value;
  if (type === 'RangeCheck') {
    const range = {};
    const min = fieldValue('min');
    const max = fieldValue('max');
    if (min) range.min = parseBound(min);
    if (max) range.max = parseBound(max);
    range.inclusive = fieldValue('inclusive') === 'true';
    const clamps = fieldValue('clamps');
    if (clamps) range.clamps = clamps === 'true';
    return `RangeCheck.${JSON.stringify(range)}`;
  }
  if (type === 'CallbackArgCheck') {
    const mode = fieldValue('mode');
    const schema = fieldValue('jsonSchema');
    const signature = schema ? `JSON${schema}` : fieldValue('signature');
    const condition = fieldValue('condition');
    return `CallbackArgCheck.${mode}${condition ? `?${condition}` : ''}(${signature})`;
  }
  if (type === 'RuntimeIdCheck') return `RuntimeIdCheck.${fieldValue('target')}`;
  if (type === 'ObjectType') return `ObjectType.${fieldValue('type')}`;
  if (type === 'StringValidator') {
    return fieldValue('validator') === 'Option'
      ? `StringValidator.Option[${fieldValue('options').split(',').map((value) => JSON.stringify(value.trim())).join(',')}]`
      : 'StringValidator.ValidVariableId';
  }
  if (type === 'GraphicsCheck') return `GraphicsCheck.${fieldValue('check')}`;
  if (type === 'Conditional') return `Conditional.${fieldValue('parameter')}`;
  if (type === 'MethodTouched') return fieldValue('reset') ? 'MethodTouched.$Reset$' : `MethodTouched.${fieldValue('method')}`;
  if (type === 'Deprecated') {
    let check = `Deprecated.${fieldValue('replacement')}`;
    const severity = fieldValue('severity');
    const message = fieldValue('message');
    const hint = fieldValue('hint');
    if (severity && message) check += `$?${severity}$:${message}${hint ? `$>${hint}` : ''}`;
    return check;
  }
  return '';
}

function parseBound(value) {
  if (/^\$(?:PP|CUSTOM)\..*\$$/.test(value)) return value;
  const number = Number(value);
  return Number.isNaN(number) ? value : number;
}

function selectClass(className) {
  state.className = className;
  const methods = Object.keys(state.apiReference.classes[className].methods).sort();
  state.methodName = methods[0];
  selectMethod(state.methodName);
}

function selectMethod(methodName) {
  state.methodName = methodName;
  const apiMethod = state.apiReference.classes[state.className].methods[methodName];
  const constrained = Object.keys(state.constraints[state.className]?.[methodName] || {});
  const parameterNames = (apiMethod.parameters || []).map((parameter) => parameter.name);
  const argumentsList = [...new Set([...constrained, ...parameterNames])].sort();
  state.argumentName = argumentsList[0] || 'this';
  renderArgument();
}

function selectArgument(argumentName) {
  state.argumentName = argumentName;
  renderArgument();
  renderTree();
}

function renderTree() {
  const query = elements.treeSearch.value.trim().toLowerCase();
  const tokens = query.split(/\s+/).filter(Boolean);
  const expandedPaths = new Set([...elements.apiTree.querySelectorAll('details')]
    .filter((details) => details.open)
    .map((details) => details.dataset.path));
  elements.apiTree.replaceChildren();

  for (const className of Object.keys(state.apiReference.classes).sort()) {
    const apiClass = state.apiReference.classes[className];
    const methodEntries = [];
    for (const methodName of Object.keys(apiClass.methods).sort()) {
      const apiMethod = apiClass.methods[methodName];
      const constrainedObject = state.constraints[className]?.[methodName] || {};
      const constrained = Object.keys(constrainedObject);
      const hasDiagnostics = Object.values(constrainedObject).some((checks) => Array.isArray(checks) && checks.length > 0);
      if (elements.diagnosticOnly.checked && !hasDiagnostics) continue;
      const parameterNames = (apiMethod.parameters || []).map((parameter) => parameter.name);
      const argumentNames = elements.diagnosticOnly.checked
        ? constrained.filter((argumentName) => constrainedObject[argumentName].length > 0).sort()
        : [...new Set([...constrained, ...parameterNames])].sort();
      const names = argumentNames.length ? argumentNames : ['this'];
      const matchingArguments = names.filter((argumentName) => {
        const path = `${className}.${methodName}.${argumentName}`.toLowerCase();
        return tokens.every((token) => path.includes(token));
      });
      if (!query || matchingArguments.length) methodEntries.push({ methodName, names, matchingArguments });
    }

    if (query && methodEntries.length === 0) continue;
    const classDetails = document.createElement('details');
    classDetails.className = 'treeClass';
    classDetails.dataset.path = `class:${className}`;
    classDetails.open = expandedPaths.has(classDetails.dataset.path) || Boolean(query) || className === state.className;
    const classSummary = document.createElement('summary');
    classSummary.textContent = className;
    classDetails.append(classSummary);

    for (const { methodName, names, matchingArguments } of methodEntries) {
      const methodDetails = document.createElement('details');
      methodDetails.className = 'treeMethod';
      methodDetails.dataset.path = `class:${className}.method:${methodName}`;
      methodDetails.open = expandedPaths.has(methodDetails.dataset.path) || Boolean(query) || (className === state.className && methodName === state.methodName);
      const methodSummary = document.createElement('summary');
      methodSummary.textContent = methodName;
      methodDetails.append(methodSummary);
      const visibleNames = query ? matchingArguments : names;
      for (const argumentName of visibleNames) {
        const button = document.createElement('button');
        button.className = 'treeArgument';
        button.textContent = argumentName;
        button.classList.toggle('selected', className === state.className && methodName === state.methodName && argumentName === state.argumentName);
        button.title = `${className}.${methodName}.${argumentName}`;
        button.onclick = () => {
          state.className = className;
          state.methodName = methodName;
          selectArgument(argumentName);
        };
        methodDetails.append(button);
      }
      classDetails.append(methodDetails);
    }
    elements.apiTree.append(classDetails);
  }
}

function renderArgument() {
  const method = state.apiReference.classes[state.className].methods[state.methodName];
  const parameter = (method.parameters || []).find((entry) => entry.name === state.argumentName);
  elements.selectionTitle.textContent = `${state.className}.${state.methodName}.${state.argumentName}`;
  elements.apiInfo.textContent = parameter
    ? `${parameter.type || 'Unknown type'}${parameter.constraints ? ` - ${parameter.constraints}` : ''}`
    : state.argumentName === 'this' ? 'Special sentinel argument.' : 'Not present in the API reference.';

  const checks = selectedChecks();
  elements.checks.replaceChildren();
  if (checks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'No checks for this argument.';
    elements.checks.append(empty);
  }

  checks.forEach((check, index) => {
    const row = document.createElement('div');
    row.className = 'check';
    const code = document.createElement('code');
    code.textContent = check;
    const replace = document.createElement('button');
    replace.textContent = 'Edit';
    replace.onclick = () => {
      state.rawMode = true;
      renderBuilder();
      elements.checkForm.querySelector('[data-field="raw"]').value = check;
      elements.checkForm.querySelector('[data-field="raw"]').dataset.index = index;
    };
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = () => {
      selectedChecks().splice(index, 1);
      renderArgument();
      setMessage('Check removed.');
    };
    row.append(code, replace, remove);
    elements.checks.append(row);
  });
}

async function validate() {
  const response = await fetch('/api/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ constraints: state.constraints })
  });
  const result = await response.json();
  if (result.issues.length === 0) {
    elements.validationOutput.textContent = 'No issues found.';
    setMessage('Validation passed.');
    return true;
  }
  elements.validationOutput.textContent = result.issues
    .map((entry) => `${entry.severity.toUpperCase()}: ${entry.path}: ${entry.message}`)
    .join('\n');
  setMessage(`${result.issues.length} issue(s) found.`, true);
  return false;
}

async function save() {
  if (!await validate()) return;
  const response = await fetch('/api/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ constraints: state.constraints })
  });
  const result = await response.json();
  if (!response.ok) {
    setMessage(result.error || 'Save failed.', true);
    return;
  }
  setMessage('Saved. A .bak backup was created.');
}

function addOrReplaceCheck() {
  const value = buildCheck().trim();
  if (!value) {
    setMessage('Fill in the required fields first.', true);
    return;
  }
  const checks = mutableSelectedChecks();
  const rawField = elements.checkForm.querySelector('[data-field="raw"]');
  const index = rawField ? Number(rawField.dataset.index) : -1;
  if (Number.isInteger(index) && index >= 0 && index < checks.length) checks[index] = value;
  else checks.push(value);
  renderArgument();
  setMessage('Unsaved change.');
}

function clearBuilder() {
  state.rawMode = false;
  renderBuilder();
}

function deleteArgumentChecks() {
  const method = state.constraints[state.className]?.[state.methodName];
  if (!method || !method[state.argumentName]) return;
  delete method[state.argumentName];
  renderArgument();
  setMessage('Argument checks removed.');
}

const guideSections = {
  RangeCheck: 'Range checks',
  CallbackArgCheck: 'Callback checks',
  RuntimeIdCheck: 'Runtime ID checks',
  ObjectType: 'Object type checks',
  StringValidator: 'String validators',
  GraphicsCheck: 'Graphics checks',
  Conditional: 'Conditional checks',
  MethodTouched: 'Touched methods',
  Deprecated: 'Deprecation checks'
};

function getGuideSection(type) {
  const heading = guideSections[type];
  if (!heading) return state.guide;
  const lines = state.guide.split('\n');
  const start = lines.findIndex((line) => line.trim() === `### ${heading}`);
  if (start < 0) return state.guide;
  const end = lines.findIndex((line, index) => index > start && line.startsWith('### '));
  return lines.slice(start, end < 0 ? lines.length : end).join('\n');
}

async function loadGuide() {
  if (!state.guide) state.guide = await fetch('/api/guide').then((response) => response.text());
}

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function highlightCode(source, language) {
  const tokenPattern = /(\/\/.*$|#.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b(?:const|var|function|return|if|else|true|false|null|class|new)\b)/gms;
  const keywordPattern = /^(const|var|function|return|if|else|true|false|null|class|new)$/;
  let result = '';
  let last = 0;
  for (const match of source.matchAll(tokenPattern)) {
    result += escapeHtml(source.slice(last, match.index));
    const token = match[0];
    const kind = token.startsWith('//') || token.startsWith('#') ? 'comment'
      : token.startsWith('"') || token.startsWith("'") ? 'string'
      : keywordPattern.test(token) ? 'keyword' : 'number';
    result += `<span class="code-${kind}">${escapeHtml(token)}</span>`;
    last = match.index + token.length;
  }
  return result + escapeHtml(source.slice(last));
}

function inlineMarkdown(value) {
  const code = [];
  let text = escapeHtml(value).replace(/`([^`]+)`/g, (_, content) => {
    code.push(`<code>${content}</code>`);
    return `@@CODE${code.length - 1}@@`;
  });
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
  return text.replace(/@@CODE(\d+)@@/g, (_, index) => code[Number(index)]);
}

function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r/g, '').split('\n');
  const html = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    const fence = line.match(/^```(.*)$/);
    if (fence) {
      const language = fence[1].trim();
      const code = [];
      index += 1;
      while (index < lines.length && !lines[index].startsWith('```')) code.push(lines[index++]);
      index += 1;
      html.push(`<pre class="codeBlock"><code class="language-${escapeHtml(language || 'text')}">${highlightCode(code.join('\n'), language)}</code></pre>`);
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      html.push(`<h${heading[1].length}>${inlineMarkdown(heading[2])}</h${heading[1].length}>`);
      index += 1;
      continue;
    }
    if (line.startsWith('> ')) {
      const quote = [];
      while (index < lines.length && lines[index].startsWith('> ')) quote.push(lines[index++].slice(2));
      html.push(`<blockquote>${quote.map(inlineMarkdown).join('<br>')}</blockquote>`);
      continue;
    }
    if (line.match(/^[-*] /)) {
      const items = [];
      while (index < lines.length && lines[index].match(/^[-*] /)) items.push(`<li>${inlineMarkdown(lines[index++].slice(2))}</li>`);
      html.push(`<ul>${items.join('')}</ul>`);
      continue;
    }
    if (line.trim() && index + 1 < lines.length && /^\|?\s*:?-{3,}/.test(lines[index + 1])) {
      const headers = line.split('|').map((cell) => cell.trim()).filter(Boolean);
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].includes('|')) {
        rows.push(lines[index++].split('|').map((cell) => cell.trim()).filter(Boolean));
      }
      html.push(`<table><thead><tr>${headers.map((cell) => `<th>${inlineMarkdown(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${inlineMarkdown(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      continue;
    }
    if (!line.trim()) {
      index += 1;
      continue;
    }
    const paragraph = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !lines[index].match(/^(#{1,4})\s|^```|^> |^[-*] /)) paragraph.push(lines[index++]);
    html.push(`<p>${paragraph.map(inlineMarkdown).join('<br>')}</p>`);
  }
  return html.join('\n');
}

async function showGuide(sectionOnly = false) {
  await loadGuide();
  const type = elements.checkTypeSelect.value;
  elements.helpTitle.textContent = sectionOnly ? `${type} guide` : 'Constraint Guide';
  elements.guideHtml.innerHTML = renderMarkdown(sectionOnly ? getGuideSection(type) : state.guide);
  elements.helpDialog.showModal();
}

async function init() {
  const response = await fetch('/api/state');
  const data = await response.json();
  state.constraints = data.constraints;
  state.apiReference = data.apiReference;
  updateSelect(elements.checkTypeSelect, checkTypes, 'RangeCheck');
  const classes = Object.keys(state.apiReference.classes).sort();
  selectClass(classes[0]);
  renderTree();
  renderBuilder();
}

elements.treeSearch.oninput = renderTree;
elements.diagnosticOnly.onchange = renderTree;
elements.expandAllButton.onclick = () => elements.apiTree.querySelectorAll('details').forEach((details) => { details.open = true; });
elements.collapseAllButton.onclick = () => elements.apiTree.querySelectorAll('details').forEach((details) => { details.open = false; });
elements.checkTypeSelect.onchange = () => { state.rawMode = false; renderBuilder(); };
elements.rawModeButton.onclick = () => { state.rawMode = !state.rawMode; renderBuilder(); };
elements.addButton.onclick = addOrReplaceCheck;
elements.clearBuilderButton.onclick = clearBuilder;
elements.deleteButton.onclick = deleteArgumentChecks;
elements.validateButton.onclick = validate;
elements.saveButton.onclick = save;
elements.checkHelpButton.onclick = () => showGuide(true);
init().catch((error) => setMessage(error.message, true));
