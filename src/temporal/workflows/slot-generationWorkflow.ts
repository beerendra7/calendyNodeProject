import { proxyActivities } from "@temporalio/workflow";
// import all the type of the activity functions as global {}
import * as activities from "../activities/index.js";
import type { RegenerateHostSlotsInput } from "../../utils/interface.js";


// here we can also add specific task queue to seperate the concerns
// Create the proxy activites type safety from activities 
const { regenerateHostSlotsActivity } = proxyActivities<typeof activities>({
    retry: { maximumAttempts: 3},
    startToCloseTimeout: '10 minutes',
    // taskQueue : "slot"
})


// work flow to trigger the proxy acitivity
export async function regenerateHostSlotsWorkflow(input: RegenerateHostSlotsInput) {
    await  regenerateHostSlotsActivity(input);
}