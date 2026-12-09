#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const Ajv2020 = require("ajv/dist/2020");

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = path.join(projectRoot, "data", "schema", "lesson-pack.schema.json");
const questionSchemaPath = path.join(projectRoot, "data", "schema", "question.schema.json");
const inputPath = process.argv[2];

if (!inputPath) {
  console.error("FAIL: يجب تمرير مسار ملف حزمة الدرس.");
  process.exit(1);
}

function readJson(filePath, label) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    console.error(`FAIL: تعذر قراءة ${label}: ${error.message}`);
    process.exit(1);
  }
}

const schema = readJson(schemaPath, "المخطط");
const questionSchema = readJson(questionSchemaPath, "مخطط السؤال");
const lessonPack = readJson(path.resolve(process.cwd(), inputPath), "حزمة الدرس");
const ajv = new Ajv2020({ allErrors: true, strict: false });
ajv.addSchema(questionSchema);
const validate = ajv.compile(schema);

if (validate(lessonPack)) {
  console.log(`PASS: ${inputPath} يطابق مخطط حزمة الدرس.`);
  process.exit(0);
}

console.error("FAIL: حزمة الدرس لا تطابق المخطط:");
for (const error of validate.errors ?? []) {
  const location = error.instancePath || "/";
  console.error(`- ${location}: ${error.message}`);
}
process.exit(1);
