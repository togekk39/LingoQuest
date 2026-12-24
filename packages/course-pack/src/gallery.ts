import { z } from 'zod';
export const galleryInquiries = ['board', 'absence', 'approval'] as const;
export const galleryTurnSchema = z.enum([
  'rules',
  'ask',
  'scope',
  'confirm',
  'guest',
  'decline',
  'wait',
  'early',
  'fit',
  'prefer',
  'offer',
  'progress',
  'milestones',
  'obstacle',
  'decision',
  'summary',
  ...galleryInquiries,
  'assign',
  'status',
  'plan',
  'report',
  'delivery',
  'who',
  'conditional',
  'venue',
  'rumor',
  'change',
  'clarify',
  'revise',
  'notify',
]);
export type GalleryTurn = z.infer<typeof galleryTurnSchema>;
const text = z.string().min(1).max(2000);
const consent = z
  .object({
    person: z.enum(['Haru', 'Eva']),
    subject: z.enum(['origami', 'Eva', 'drawing', 'labels']),
    action: z.enum(['photograph', 'display', 'publish', 'print']),
    purpose: z.enum(['journal', 'exhibition', 'online']),
    audience: z.enum(['private', 'gallery', 'public']),
    decision: z.enum([
      'unknown',
      'requested',
      'granted',
      'conditional',
      'refused',
      'withdrawn',
      'awaiting',
    ]),
    noFlash: z.boolean(),
    noVisitors: z.boolean(),
    source: galleryTurnSchema,
  })
  .strict();
export type GalleryConsent = z.infer<typeof consent>;
const task = z
  .object({
    id: z.enum(['photos', 'captions', 'labels']),
    description: text,
    owner: z.enum(['Luz', 'Sam', 'Haru', 'Eva']),
    status: z.enum([
      'proposed',
      'assigned',
      'started',
      'completed',
      'blocked',
      'approved',
      'published',
    ]),
    dependsOn: z.array(z.enum(['captions', 'approval'])).max(2),
  })
  .strict();
const choice = z.enum(['return', 'drawing', 'signs']);
export const galleryStateSchema = z
  .object({
    snapshot: z.boolean(),
    version: z.number().int().min(0).max(3),
    history: z
      .array(
        z
          .object({
            turn: galleryTurnSchema,
            source: text,
            material: text.optional(),
            answer: text,
            reply: text.optional(),
          })
          .strict(),
      )
      .max(40),
    permissions: z.array(consent).max(20),
    tasks: z.array(task).max(3),
    original: z.string().optional(),
    notice: z.string().optional(),
    revised: z.string().optional(),
    approval: z.enum(['unknown', 'pending', 'refused', 'approved']),
    available: z.boolean().optional(),
    access: z.boolean().optional(),
    proposed: z.array(choice).max(3),
    agreed: choice.optional(),
    alternative: choice.optional(),
    handover: z.enum(['pending', 'sent', 'clarified', 'confirmed']),
    final: text.optional(),
    invitation: z.boolean(),
  })
  .strict();
export type GalleryState = z.infer<typeof galleryStateSchema>;
