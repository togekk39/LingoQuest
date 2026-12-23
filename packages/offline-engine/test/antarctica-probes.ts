// Frozen cases before implementation. Casos fijados antes de la implementación.
// ID, prompt or state, input, expected evidence, transition.
// ID, consigna o estado, entrada, evidencia esperada, transición.
export const antarcticaProbes = [
  ['P1','State the rule','Visitors must stay on the marked route.','obligation','advance'],
  ['P2','State the rule','Visitors may stay on the marked route.','optional','retry'],
  ['P3','Field observation','Snowfall covered some markers.','reported','advance'],
  ['P4','Update requested','The request clears the route.','unconfirmed','hold'],
  ['B1','Assign verification','The lead guide must confirm the route is clear.','owner','advance'],
  ['B2','Assign verification','The lead guide has to confirm that the route is clear.','owner','advance'],
  ['B3','Assign verification','Sam must confirm the route is clear.','wrong source','retry'],
  ['B4','First briefing','land','no clearance','hold'],
  ['R1','Reconstruct the log','Snowfall, delay, request, update.','chronological','advance'],
  ['R2','Attribute the delay','Inez recommended the delay.','misattributed','retry'],
  ['R3','Before update','open log','morning only','hold'],
  ['R4','Onboard after clearance','restore: We kept the ship session.','same draft','onboard'],
  ['C1','Past alternative','If the markers had remained visible, the team might have considered an earlier landing.','hypothetical','advance'],
  ['C2','Past alternative','The team might have considered an earlier landing if the markers had remained visible.','hypothetical','advance'],
  ['C3','Past alternative','If the markers would have remained visible, the team might considered an earlier landing.','malformed','retry'],
  ['C4','Pending with alternative','consider earlier visit','no clearance','hold'],
  ['A1','Visitors before clearance','We can go ashore only after the lead guide says the route is clear.','conditional','advance'],
  ['A2','Visitors before clearance','We can go ashore now.','permission changed','retry'],
  ['A3','Clearance after onboard preference','choose revised visit and restore','cleared','visit'],
  ['A4','2 unique earlier stops, 1 duplicate, 90 XP','replay ending','3 of 20','90 XP'],
  ['E1','Unassisted complete form','all keys, observed 2 on every row','five met','met'],
  ['E2','Independent listening','only critical item missed','4/5 critical miss','practice'],
  ['E3','Transcript and unreviewed speech','submit complete grids','listening and speech pending','pending'],
  ['E4','Submitted first attempt and targeted practice','start alternate at day seven','first preserved','new form'],
] as const;
