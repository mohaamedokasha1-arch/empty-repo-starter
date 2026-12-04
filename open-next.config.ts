// OpenNext for Cloudflare configuration.
// https://opennext.js.org/cloudflare
//
// RaddAI is a fully dynamic app (server-rendered on demand, no ISR/PPR), so we
// use the default incremental cache and do NOT require an R2 bucket. If you
// later add ISR/revalidation, swap in the R2 override (see DEPLOYMENT.md).
import { defineCloudflareConfig } from '@opennextjs/cloudflare';

export default defineCloudflareConfig({});