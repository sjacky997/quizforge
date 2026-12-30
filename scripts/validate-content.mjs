#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packsDirectory = path.join(root, 'src', 'content', 'packs');
const errors = [];
const summaries = [];

const fail = (file, message) => errors.push(`${file}: ${message}`);
const isObject = value => typeof value === 'object' && value !== null && !Array.isArray(value);
const isStringArray = value => Array.isArray(value) && value.every(item => typeof item === 'string');
const isIndex = (value, length) =>
  Number.isInteger(value) && value >= 0 && value < length;

function validateQuestion(file, question, index, ids) {
  const at = `questions[${index}]`;
  if (!isObject(question)) return fail(file, `${at} must be an object.`);
  if (typeof question.id !== 'string' || !question.id) return fail(file, `${at}.id is required.`);
  if (ids.has(question.id)) fail(file, `duplicate question id: ${question.id}.`);
  ids.add(question.id);

  if (!['single', 'tf', 'multi', 'fill'].includes(question.type)) {
    fail(file, `${at}.type is invalid.`);
  }
  if (!['easy', 'medium', 'hard'].includes(question.difficulty)) {
    fail(file, `${at}.difficulty is invalid.`);
  }
  if (typeof question.prompt !== 'string' || !question.prompt.trim()) {
    fail(file, `${at}.prompt is required.`);
  }
  if (typeof question.explanation !== 'string' || !question.explanation.trim()) {
    fail(file, `${at}.explanation is required.`);
  }

  if (question.type === 'tf') {
    if (typeof question.answer !== 'boolean') fail(file, `${at}.answer must be boolean.`);
  } else if (question.type === 'fill') {
    if (!isStringArray(question.acceptedAnswers) || question.acceptedAnswers.length === 0) {
      fail(file, `${at}.acceptedAnswers must be a non-empty string array.`);
    }
  } else if (question.type === 'single' || question.type === 'multi') {
    if (!isStringArray(question.choices) || question.choices.length < 2) {
      fail(file, `${at}.choices must contain at least two strings.`);
    } else if (question.type === 'single') {
      if (!isIndex(question.answer, question.choices.length)) {
        fail(file, `${at}.answer must point at a choice.`);
      }
    } else if (
      !Array.isArray(question.answer) ||
      question.answer.length === 0 ||
      !question.answer.every(value => isIndex(value, question.choices.length)) ||
      new Set(question.answer).size !== question.answer.length
    ) {
      fail(file, `${at}.answer must be unique, valid choice indexes.`);
    }
  }
}

function validatePack(file, pack) {
  const slug = path.basename(file, '.json');
  if (!isObject(pack)) return fail(file, 'pack must be an object.');
  if (pack.schemaVersion !== 1) fail(file, 'schemaVersion must be 1.');
  if (pack.id !== slug) fail(file, `id must match the file name (${slug}).`);
  if (typeof pack.title !== 'string' || !pack.title.trim()) fail(file, 'title is required.');
  if (!isObject(pack.difficulties)) fail(file, 'difficulties are required.');
  else {
    for (const key of ['easy', 'medium', 'hard', 'mixed']) {
      if (!isObject(pack.difficulties[key])) fail(file, `difficulty "${key}" is required.`);
    }
  }

  const referenceIds = new Set();
  if (!Array.isArray(pack.references)) fail(file, 'references must be an array.');
  else {
    pack.references.forEach((reference, index) => {
      if (!isObject(reference) || typeof reference.id !== 'string') {
        return fail(file, `references[${index}].id is required.`);
      }
      if (referenceIds.has(reference.id)) fail(file, `duplicate reference id: ${reference.id}.`);
      referenceIds.add(reference.id);
      if (!isStringArray(reference.columns) || !Array.isArray(reference.rows)) {
        return fail(file, `references[${index}] needs columns and rows.`);
      }
      reference.rows.forEach((row, rowIndex) => {
        if (!isStringArray(row) || row.length !== reference.columns.length) {
          fail(file, `references[${index}].rows[${rowIndex}] has the wrong number of cells.`);
        }
      });
    });
  }

  if (!Array.isArray(pack.questions) || pack.questions.length === 0) {
    fail(file, 'questions must be a non-empty array.');
    return;
  }
  const ids = new Set();
  pack.questions.forEach((question, index) => validateQuestion(file, question, index, ids));

  if (!Array.isArray(pack.focusGroups)) fail(file, 'focusGroups must be an array.');
  else {
    pack.focusGroups.forEach((group, index) => {
      if (!isObject(group)) return fail(file, `focusGroups[${index}] must be an object.`);
      if (!isStringArray(group.referenceIds)) {
        fail(file, `focusGroups[${index}].referenceIds must be a string array.`);
      } else if (!group.referenceIds.every(id => referenceIds.has(id))) {
        fail(file, `focusGroups[${index}] references an unknown table.`);
      }
      if (!Array.isArray(group.categories) || group.categories.length === 0) {
        fail(file, `focusGroups[${index}].categories must be a non-empty array.`);
        return;
      }
      group.categories.forEach((category, categoryIndex) => {
        const at = `focusGroups[${index}].categories[${categoryIndex}]`;
        if (!isObject(category) || !category.id || !category.label || !isObject(category.filter)) {
          fail(file, `${at} needs id, label and filter.`);
        }
      });
    });
  }

  const typeCounts = { single: 0, tf: 0, multi: 0, fill: 0 };
  for (const question of pack.questions) {
    if (question && Object.hasOwn(typeCounts, question.type)) typeCounts[question.type] += 1;
  }
  summaries.push({
    file: slug,
    questions: pack.questions.length,
    types: typeCounts,
    focusGroups: Array.isArray(pack.focusGroups) ? pack.focusGroups.length : 0,
    references: referenceIds.size,
  });
}

const files = fs.existsSync(packsDirectory)
  ? fs.readdirSync(packsDirectory).filter(file => file.endsWith('.json')).sort()
  : [];

if (files.length === 0) {
  fail('src/content/packs', 'no subject pack JSON files found.');
}

for (const file of files) {
  const filePath = path.join(packsDirectory, file);
  try {
    validatePack(file, JSON.parse(fs.readFileSync(filePath, 'utf8')));
  } catch (error) {
    fail(file, `could not parse JSON: ${error.message}`);
  }
}

if (errors.length > 0) {
  console.error(`Content validation failed (${errors.length}):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

for (const summary of summaries) {
  console.log(
    `✓ ${summary.file}: ${summary.questions} 題 ` +
      `(${summary.types.single} 單選 / ${summary.types.tf} 判斷 / ` +
      `${summary.types.multi} 多選 / ${summary.types.fill} 填空), ` +
      `${summary.focusGroups} 專練組, ${summary.references} 速查表`,
  );
}
console.log(`\n內容驗證通過：${summaries.length} 個學科，共 ${summaries.reduce((sum, item) => sum + item.questions, 0)} 題。`);
