import type { B2Form } from '@lingoquest/course-pack';
function item(prompt: string, correct: number, ...options: [string, string, string]) {
  return { prompt, options, correct, critical: false };
}
const constraint = (q: ReturnType<typeof item>) => ({ ...q, critical: true });
export const b2Forms: B2Form[] = [
  {
    id: 'antarctica-exit-archive',
    setting: 'Neighborhood sound archive',
    brief:
      'Advise a community board on Saturday’s listening event. Reconcile a radio discussion with two written sources. Decide how to include residents while respecting contributors.',
    audio: [
      'Welcome to City Desk. On Saturday, a neighborhood group was going to play interviews with former factory workers in the old union hall. A broken water pipe has put that room out of action. The library has offered its reading room instead. Our guests disagree about how much of the event can survive the move. First, let’s hear from the volunteer who collected the tapes.',
      'When we interviewed people, several said they would speak only if they knew who could hear them. Our agreement allows supervised listening in a public building. It rules out putting the voices online, even for a single evening, even behind a password. Moving to the library is fine. Broadcasting the interviews from there would break the promise that made the project possible.',
      'I organize the neighborhood bus. A single session was the reason we could bring people from the retirement center. Two smaller sessions might suit the library, but a longer wait between rides is exhausting for our passengers. I’m glad we have somewhere to go. I just wish the people proposing a second session had asked who would actually be able to attend it.',
      'There’s a suggestion in this morning’s paper that the group could simply post written versions for people who stay home. I would be careful with that. The interviews mention colleagues by name. A summary of the public history of the factory is one thing. Reproducing what somebody said about a particular supervisor is quite another. We have permission for a listening event, nothing more.',
      'I’ve just heard from the driver. Yesterday we expected only one return trip. A school canceled its afternoon booking, so we can now run a second bus back at no extra cost. That doesn’t settle the issue of getting everybody there. It does mean we could offer people a choice of when to leave, provided we know in advance which ride they prefer.',
      'So the venue has changed, and one transport problem looks easier than it did an hour ago. The board still has to decide how many sessions to offer and what to tell people who cannot travel. The volunteers want a decision by tomorrow morning. If the original hall had remained open, the need to plan for different audiences might never have come up.',
    ],
    listening: [
      item(
        'Why are the guests speaking?',
        1,
        'To negotiate the sale of recordings',
        'To weigh ways of keeping an event accessible after a move',
        'To decide who should repair a hall',
      ),
      constraint(
        item(
          'Which limit still applies at the library?',
          2,
          'Only union members may attend',
          'A password is required for streaming',
          'Listening must be supervised and the voices cannot be streamed',
        ),
      ),
      item(
        'How does the bus organizer view the move?',
        0,
        'Welcomes the offer but questions the burden on passengers',
        'Opposes using public buildings',
        'Assumes two sessions will work for everyone',
      ),
      item(
        'Why distinguish public history from comments about a supervisor?',
        2,
        'To establish who owns the factory',
        'To dispute the date of a strike',
        'To explain why a transcript would raise its own concerns',
      ),
      item(
        'What has changed since yesterday?',
        1,
        'A second trip to the library is guaranteed',
        'There is capacity for another return journey',
        'The original hall has reopened',
      ),
    ],
    documents: [
      `A · Library operations memo, Thursday, 9 a.m.

The reading room can accommodate thirty people per sitting, including volunteers and guests who remain in the room to assist relatives. Staff working at the entrance are outside that total. Please reserve two places inside for the volunteers operating the equipment. We can provide headphones but cannot supply a technician. Each sitting must finish ten minutes before the next one begins so that the equipment can be cleaned. The two available starting times are ten and eleven on Saturday morning.

The entrance on Market Street has steps. The side door on River Street is level and will be staffed from nine thirty. Although our usual policy allows visitors to photograph displays, that policy does not extend to making copies of material brought in by community groups. The organizer must collect the recordings immediately after the event. Please confirm the number of sittings by Friday morning. This offer replaces the provisional schedule circulated on Wednesday.`,
      `B · Neighborhood newsletter, Wednesday evening, with a Thursday correction

We expect forty visitors at the library and hope everyone can listen together at ten. A volunteer who toured the building last year remembers rows of seats stretching almost to the windows. On that basis, we believe there is room for everyone. We have asked the retirement center for the names of people who would like a ride. Relatives who plan to stay with a visitor should contact us separately.

Thursday, noon. The library has confirmed the side entrance will be staffed. An earlier version of this notice directed everyone to Market Street. We are checking the seating plan and will contact people directly once places are assigned. The center has received requests for transport from twelve people. Two people also asked whether a guide to the history of the site could be mailed to them. We have put that suggestion to the local museum. No one there has yet agreed to produce the guide.`,
    ],
    information: [
      item(
        'What is the memo primarily doing?',
        0,
        'Setting the terms of a replacement venue',
        'Reporting final attendance',
        'Requesting a donation',
      ),
      constraint(
        item(
          'According to the current venue rules, how many places remain after the operators take their seats?',
          1,
          'Thirty in addition to relatives',
          'Twenty-eight including relatives who stay',
          'Thirty-two including operators',
        ),
      ),
      item(
        'Which expectation conflicts with the later memo?',
        2,
        'The side door will be staffed',
        'The group needs its own operators',
        'All forty can listen together',
      ),
      item(
        'If a session starts at eleven, what follows for the earlier one?',
        0,
        'It must end by ten fifty',
        'It must use the front door',
        'It needs no equipment cleaning',
      ),
      item(
        'What remains unresolved?',
        1,
        'Which entrance is level',
        'Whether the museum will prepare a guide',
        'Who collects the recordings',
      ),
    ],
    writing: {
      prompt:
        'Report to the board. Attribute both documents, evaluate the seating estimate, qualify what remains uncertain and answer a transport objection. Recommend a feasible plan. End with a short notice for residents.',
      conditions: [
        'Cita las dos fuentes y prioriza el límite actual.',
        'Responde a la objeción sin difundir grabaciones.',
        'Adapta el aviso sin prometer la guía.',
      ],
    },
    explanation: {
      prompt:
        'Recommend a schedule. Compare access with privacy, explain what might have been different at the hall and offer a fallback for people at home.',
      conditions: [
        'Explica una disyuntiva, una hipótesis pasada y una alternativa.',
        'Respeta capacidad y consentimiento.',
      ],
    },
    interaction: {
      prompt:
        'Propose a plan to the transport coordinator. Ask what has changed, clarify the implications, relay both sides’ needs, negotiate and confirm roles and times.',
      conditions: [
        'Aclara el cambio de transporte y transmite las necesidades de ambas partes.',
        'Acuerda una opción viable y confirma responsables y tiempos.',
      ],
    },
    partner:
      'Wait for a proposal. Say “The bus can bring only eight people in time for ten.” When asked, explain that four more can arrive by eleven. Resist separating friends. Ask for a workable allocation and confirm who will contact the riders.',
  },
  {
    id: 'antarctica-exit-exhibition',
    setting: 'Traveling design exhibition',
    brief:
      'Advise the college project team about a delayed delivery. Listen to a campus panel and compare the gallery instructions with a student proposal. Decide what to open on Friday.',
    audio: [
      'You’re listening to Campus Forum. Our traveling exhibition on affordable furniture was due to open on Friday with twelve full size pieces built by design students. A truck carrying half the work has stopped for repairs. Rather than asking who is to blame, we’re asking what a fair opening would look like now. We have the workshop supervisor and a student representative with us.',
      'As a student, I want visitors to understand how the designs developed. If we display only the pieces already here, the missing teams won’t get a chance to explain their choices to employers. A drawing can tell a story that a finished chair cannot. I would give every team a space for sketches, even if that meant moving some finished work out of the main room.',
      'I run the workshop. A drawing can be put up in minutes. Furniture is different. Every piece has to be inspected by a workshop specialist before anyone can sit on it. That includes pieces that passed a check before they left campus. A long trip can loosen a joint. A teacher standing nearby is no substitute for the inspection we carry out after delivery.',
      'Some classmates want us to postpone the whole thing. I understand the appeal of having all the pieces together, but several employers have booked trains and won’t be in town next week. If we had known about the delay last month, we could have invited them later. At this point I would rather show the process than give up the conversation altogether.',
      'There’s news from the carrier. This morning the driver thought the truck could be here by Thursday evening. A replacement part has to come from another city. The earliest estimate is now Saturday afternoon, and even that depends on the repair. We can inspect what’s here tomorrow. I would avoid printing a date for demonstrations of the other pieces until we have actually seen them.',
      'That leaves a choice between a smaller opening on Friday and a later event that some guests would miss. An employer has offered to comment on early sketches as well as finished work. The college still has to arrange the room and decide how to describe the missing exhibits. Students will receive the final plan by email once the gallery has agreed to it.',
    ],
    listening: [
      item(
        'What problem frames the discussion?',
        2,
        'How to replace a workshop supervisor',
        'How to select prize winners',
        'How to give teams fair exposure despite a delay',
      ),
      constraint(
        item(
          'When can visitors sit on a piece?',
          0,
          'After a specialist inspects it following delivery',
          'As soon as a teacher is nearby',
          'Whenever a campus check was completed',
        ),
      ),
      item(
        'What does the student favor?',
        1,
        'Opening only after every delivery',
        'Keeping the meeting with employers and showing the process',
        'Giving the main room to finished pieces alone',
      ),
      item(
        'Why mention a joint coming loose?',
        0,
        'To show why an earlier check may no longer be reliable',
        'To prove the driver caused damage',
        'To explain why drawings need inspection',
      ),
      item(
        'How did the carrier’s estimate change?',
        2,
        'Friday became a guaranteed opening',
        'Saturday was moved forward to Thursday',
        'Thursday evening became Saturday afternoon at the earliest',
      ),
    ],
    documents: [
      `A · Gallery manager to project staff, Wednesday afternoon

The college has reserved our main room from noon to four on Friday. We have changed the arrangement described in last week’s brochure. The mobile partitions must remain in storage because they would block the newly marked emergency exit. Use the twelve wall panels for drawings. Each panel can take two sheets of paper. The six low platforms along the windows are available for finished objects as long as the central aisle stays clear. Do not attach anything directly to the glass.

A member of our staff will unlock the loading entrance at ten on Friday. We can store crates in the office during the event, provided someone removes them before closing. We have no staff available to supervise an extra evening session. The college has asked about a second booking for next week. We can only consider that request after the community orchestra tells us whether it still needs the room for rehearsal.`,
      `B · Student committee proposal, Tuesday

Each of the twelve teams has prepared two drawings showing a problem and the solution it developed. Our first choice is to mount those drawings on the portable partitions pictured in the brochure. That would create a narrow corridor where visitors could see each team’s early decisions before encountering a finished object. We could also invite employers to write questions on cards and leave them in a box near the door.

Six completed pieces are already at the gallery. Students can explain their work in pairs, taking turns so that everyone has time to talk to guests. We would prefer to leave all packing material in the office overnight and collect it on Saturday. If a second event becomes possible, the committee will ask the careers office to invite local employers who missed the first afternoon. We have not yet contacted those employers. Our immediate concern is that every team should have something visible on Friday.`,
    ],
    information: [
      item(
        'Why did the gallery manager write?',
        2,
        'To describe how to build a partition',
        'To evaluate student work',
        'To update the conditions for using the gallery',
      ),
      constraint(
        item(
          'Which source governs the display layout?',
          0,
          'The later memo, which keeps the partitions in storage',
          'The brochure, which authorizes a corridor',
          'The committee, which may cover the glass',
        ),
      ),
      item(
        'Which other proposal conflicts with the memo?',
        1,
        'Collecting questions on cards',
        'Keeping crates overnight',
        'Working in pairs',
      ),
      item(
        'What can be inferred from the panel sizes?',
        2,
        'Only six teams can show drawings',
        'One drawing per team must be removed',
        'All twenty-four sheets fit if each team uses a panel',
      ),
      item(
        'What still depends on an outside decision?',
        0,
        'Availability of a second booking',
        'The number of drawings prepared',
        'The Friday closing time',
      ),
    ],
    writing: {
      prompt:
        'Write to project staff. Compare the reliability of the two documents, identify uncertainties and answer an objection about equal exposure. Propose a layout. Add a short announcement for visiting employers.',
      conditions: [
        'Atribuye ambas fuentes y actualiza el diseño sin divisiones móviles.',
        'Responde a la objeción y conserva la incertidumbre de la entrega.',
        'Adapta el anuncio al público sin prometer otra fecha.',
      ],
    },
    explanation: {
      prompt:
        'Recommend whether to open on Friday. Explain the tradeoff, consider what earlier notice might have changed and offer a backup if the truck arrives even later.',
      conditions: [
        'Justifica la decisión, una hipótesis pasada y un plan alternativo.',
        'Mantiene el requisito de inspección y la fecha incierta.',
      ],
    },
    interaction: {
      prompt:
        'Make a proposal to the gallery coordinator. Clarify the new issue, explain how it affects students and staff, negotiate an adjustment and confirm who will do what by when.',
      conditions: [
        'Aclara la restricción de montaje y media entre estudiantes y galería.',
        'Confirma tiempos, responsabilidades y una solución viable.',
      ],
    },
    partner:
      'After the proposal, say “Our loading entrance will open an hour late.” If asked, explain that students may bring drawings through the front entrance at ten, but no crates. Press for equal visibility at noon and confirm the revised division of work.',
  },
];
