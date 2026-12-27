#!/usr/bin/env node

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { resolveChannel } from "../../../scripts/lib/channel-lookup.mjs";
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import {
  countSectionWords, resolveWpm, estimateSeconds, formatDuration, qualityCheck, parseArgs,
} from './validate.js';

const require = createRequire(import.meta.url);
const topicLog = require('../../utils/topic-log.cjs');

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..', '..');

const templates = {
  'cinematic-documentary': () => import('./templates/cinematic-documentary.js'),
  'minimal': () => import('./templates/minimal.js'),
  'motion-graphics': () => import('./templates/motion-graphics.js'),
};

const shortsTemplates = {
  'cinematic-documentary': () => import('./templates/cinematic-documentary-shorts.js'),
  'minimal': () => import('./templates/minimal-shorts.js'),
  'motion-graphics': () => import('./templates/motion-graphics-shorts.js'),
};

function usage() {
  console.error('Usage: node run.js <channel-id> [topic-slug] [--format longform|shorts] [--wpm N]');
  console.error('  channel-id  e.g. 1, 2, 3');
  console.error('  topic-slug  optional — generate script for a specific research file');
  console.error('  --format    optional — defaults to "longform"; use "shorts" for short-form');
  console.error('  --wpm       optional — measured words per minute of the locked channel voice');
  console.error('              (else voice_wpm on the research file or channel; else generic style WPM, with a warning)');
  process.exit(1);
}

function loadChannelsConfig() {
  const configPath = join(ROOT, 'config', 'channels.json');
  if (!existsSync(configPath)) {
    console.error(`Channel config not found: ${configPath}`);
    process.exit(1);
  }
  return JSON.parse(readFileSync(configPath, 'utf-8'));
}

function findChannel(channels, channelId) {
  const ch = resolveChannel(channelId, channels);
  if (!ch) {
    console.error(`Channel "${channelId}" not found in channels.json`);
    process.exit(1);
  }
  return ch;
}

function findResearchFiles(channelId) {
  const dir = join(ROOT, 'data', 'research', channelId);
  if (!existsSync(dir)) {
    console.error(`Research directory not found: ${dir}`);
    process.exit(1);
  }
  return readdirSync(dir).filter(f => f.endsWith('.json') && !f.endsWith('-script.json'));
}

function loadResearch(channelId, slug) {
  const filePath = join(ROOT, 'data', 'research', channelId, `${slug}.json`);
  if (!existsSync(filePath)) {
    console.error(`Research file not found: ${filePath}`);
    process.exit(1);
  }
  return JSON.parse(readFileSync(filePath, 'utf-8'));
}

function validateResearch(research) {
  const missing = [];
  if (!research.topic) missing.push('topic');
  if (!research.topic_slug) missing.push('topic_slug');
  if (!research.key_facts || research.key_facts.length === 0) missing.push('key_facts (at least 1)');
  if (!research.strongest_angle) missing.push('strongest_angle');

  if (missing.length > 0) {
    console.error(`Research file is missing required fields: ${missing.join(', ')}`);
    process.exit(1);
  }
}

function applyTemplate(templateFn, research, channel) {
  const script = templateFn({
    topic: research.topic,
    keyFacts: research.key_facts,
    strongestAngle: research.strongest_angle,
    tone: channel.tone,
    niche: channel.niche,
    channelName: channel.channel_name,
    colors: channel.colors,
    font: channel.font,
  });

  return script;
}

function addProductionMetadata(script, channel, wpmInfo) {
  const totalWords = countSectionWords(script.sections);
  const seconds = estimateSeconds(totalWords, wpmInfo.wpm);
  script.total_words = totalWords;
  script.estimated_duration_seconds = Math.round(seconds);
  script.duration_estimate = {
    seconds,
    words: totalWords,
    wpm: wpmInfo.wpm,
    wpm_source: wpmInfo.source,
    wpm_measured: wpmInfo.measured,
  };
  script.style = channel.style;
  script.tone = channel.tone;
  script.channel_id = String(channel.id);
  return script;
}

async function main() {
  const { channelId, slug: specificSlug, format, wpm: cliWpm } = parseArgs(process.argv.slice(2));
  if (!channelId) usage();
  if (cliWpm !== null && !(Number(cliWpm) > 0)) {
    console.error(`Invalid --wpm: "${cliWpm}". Give the measured words per minute, e.g. --wpm 168.`);
    process.exit(1);
  }

  if (format !== 'longform' && format !== 'shorts') {
    console.error(`Invalid format: "${format}". Use "longform" or "shorts".`);
    process.exit(1);
  }

  const config = loadChannelsConfig();
  const channels = config.channels || config;
  const channel = findChannel(channels, channelId);

  console.log(`Channel: ${channel.channel_name} (${channel.channel_id})`);
  console.log(`Style: ${channel.style}`);
  console.log(`Tone: ${channel.tone}`);
  console.log(`Format: ${format}`);

  const templateRegistry = format === 'shorts' ? shortsTemplates : templates;
  if (!templateRegistry[channel.style]) {
    console.error(`No ${format} template for style "${channel.style}"`);
    process.exit(1);
  }

  const templateModule = await templateRegistry[channel.style]();
  const templateFn = templateModule.default || templateModule;

  const files = specificSlug
    ? [`${specificSlug}.json`]
    : findResearchFiles(channelId);

  if (files.length === 0) {
    console.error('No research files found.');
    process.exit(1);
  }

  const outputDir = join(ROOT, 'data', 'research', channelId);
  const failed = [];

  for (const file of files) {
    const slug = file.replace('.json', '');
    console.log(`\nProcessing: ${slug}`);

    const research = loadResearch(channelId, slug);
    validateResearch(research);

    const wpmInfo = resolveWpm({ cliWpm, research, channel, style: channel.style });
    if (wpmInfo.warning) console.warn(`  WARNING: ${wpmInfo.warning}`);

    let script = applyTemplate(templateFn, research, channel);
    script = addProductionMetadata(script, channel, wpmInfo);

    const { errors, warnings } = qualityCheck(script, format, { seconds: script.duration_estimate.seconds });
    script.validation = { status: errors.length ? 'fail' : 'pass', errors, warnings };
    if (warnings.length > 0) {
      console.warn('  Quality warnings:');
      warnings.forEach(i => console.warn(`    - ${i}`));
    }
    if (errors.length > 0) {
      console.error('  FAILED:');
      errors.forEach(i => console.error(`    - ${i}`));
      failed.push(slug);
    }

    const suffix = format === 'shorts' ? '-shorts-script' : '-script';
    const outputPath = join(outputDir, `${slug}${suffix}.json`);
    writeFileSync(outputPath, JSON.stringify(script, null, 2), 'utf-8');
    console.log(`  Written: ${outputPath}`);
    const est = script.duration_estimate;
    console.log(`  Words: ${script.total_words}`);
    console.log(`  Est. duration: ${est.seconds.toFixed(1)} s (${formatDuration(est.seconds)}) at ${est.wpm} wpm [${est.wpm_source}${est.wpm_measured ? '' : ', unmeasured'}]`);
    if (errors.length > 0) {
      console.warn('  Topic not reserved in the topic log, because the script failed validation.');
      continue;
    }
    try {
      topicLog.reserveTopic(channelId, research.topic, { channel_name: channel.channel_name, niche: channel.niche });
      console.log(`  Logged topic in data/topic-log.json (dedup)`);
    } catch (err) {
      console.warn(`  Topic log update skipped: ${err.message}`);
    }
  }

  if (failed.length > 0) {
    console.error(`\nValidation failed for ${failed.length} script(s): ${failed.join(', ')}`);
    process.exit(1);
  }
  console.log('\nDone.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
