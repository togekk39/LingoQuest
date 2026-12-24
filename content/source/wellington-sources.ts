// Fictional field records for June 8, 2042. Times are local.
// Registros de campo ficticios del 8 de junio de 2042. Se usa la hora local.
export const log = [
  'C1 · Coordinator · 08:10 · Dispatch log. I sent the instructions for the side entrance.',
  'D1 · Driver · 08:35 · Delivery log. I arrived at the original entrance. It was locked.',
  'T1 · Luz · 08:50 · Team log. We read the message. We do not know when it reached the team.',
].join('\n');
export const account = [
  'S1 · Sam · 09:00 · Interview. “I did not see the driver. The driver might have missed the message.”',
  'C2 · Coordinator · 09:05 · Dispatch review. “I can confirm the time I sent it. I cannot confirm delivery.”',
].join('\n');
export const report = [
  "This is Luz at the lookout. It's nine fifteen. Before we open the exhibition, we need to decide what our field notes really tell us. Our question is simple. Would clearer signage at the fork help visitors stay on the path? I think a trial is worth our time. But there's a difference between a reason to try something and evidence that it works.",
  "Let me start with our method. We took a photo of the sand beyond the rope before the first group arrived. That gave us a baseline. Then we went back to the same spot after each walk. For example, this morning I counted three sets of footprints. That gives us a count of marks in the sand. It doesn't give us a count of people.",
  "Here's another example. A visitor told me she hadn't noticed the sign until she was on her way back. That suggests we should check the view from the new path. But she never said she crossed the rope. Our sample is small, and one comment can't establish a trend. I'd call the finding preliminary. We still need to compare several walks under similar conditions.",
  "By the way, the new sign is part of the delivery we're waiting for. Sam thinks the driver may have missed a message. I heard that too, but it came from Sam, so we don't have a second witness. Back to the trial. If we move the sign and change the route at the same time, we won't know which change made a difference.",
  'Think about the weather, for example. Rain could change the count after a walk. If the number of marks goes down, that might look like good news. But what if we had rain after each walk this week and no rain at all when we took the first photo? The weather alone could explain a lower count.',
  "One more thing about the photos. I saw the draft caption for the exhibition. It calls the marks proof that three visitors crossed the rope. I'd replace that line with a question. What do the marks really show? Let the visitors compare the photos and tell us what the evidence can and cannot establish.",
  "So here's my recommendation. Keep the route the same and count footprints after each walk for a week. I counted three sets today. Let's see whether that number goes down. I'd like to show the photos at two, as planned, but I haven't heard from the venue. Please check the written update before you invite anyone. And remember, the cause of the delay is still unknown.",
];
export const bulletin = [
  'V1 · Venue coordinator · 09:30 · Exhibition and field trial',
  'The hall will open at four today. We cannot open at two. The sign arrived at nine twenty. The driver reported a locked entrance. The dispatch log shows when the message was sent. Neither record shows who read it before the delivery attempt. We cannot assign blame.',
  'A draft caption calls the marks evidence of three visitors. Replace it. The method counts sets of footprints, and one person can leave several sets. The photos give us a baseline. A change in the number of marks after a trial would be a preliminary finding. Rain or a change in the number of walks could affect that outcome.',
  'Keep the route and the length of each walk the same. Record the weather and count the marks after each walk. Compare the counts next week. A lower count might support a longer trial, but it would not prove that the sign alone made a difference.',
].join('\n\n');
export const plans =
  'P1 · Luz · 09:40 · Booking options. A preview for twenty today at four would give us early feedback. A full opening for thirty tomorrow at ten would include the whole group. Some visitors leave tonight.';
export const notice =
  'V2 · Venue coordinator · 10:00 · Final limits. The preview today at four can now take only twelve. The full opening tomorrow at ten still has room for thirty. We can send photos to anyone who cannot come. Both days the hall closes at six.';
export const prompts = {
  earlier:
    'C1 y D1 · Escribe una oración con the coordinator, send the instructions y the driver arrived. Marca lo anterior con pasado perfecto y before o by the time. Puedes invertir las cláusulas.',
  report:
    'S1 · Cuenta en una oración lo que Sam dijo que no vio. Usa said that o reported that, cambia el pronombre y retrocede el tiempo. Deja su hipótesis aparte.',
  synthesis:
    'L1 y V1 · Atribuye el conteo de Luz (count, sets of footprints), indica a qué hora abrirá la sala (the hall, will open at) y aclara qué se desconoce (the cause of the delay, unknown). Escribe tres afirmaciones en inglés. Puedes invertir los dos datos. Usa números en palabras.',
  revise:
    'V2 · Revisa tu plan. Con I recommend, indica a preview today o a full opening tomorrow y justifica el cupo con because we can invite + número en palabras + people. Puedes cambiar de plan.',
  handover:
    'V2 · Envía al equipo la decisión que acabas de guardar. Usa We will hold + evento + día + at + hora en palabras. Puedes contraer el auxiliar.',
};
