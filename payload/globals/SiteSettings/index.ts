import type { GlobalConfig } from 'payload'
import { anyone } from '@access/anyone'
import { authenticated } from '@access/authenticated'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: {
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: 'Site',
  },
  fields: [
    {
      name: 'hero',
      type: 'group',
      fields: [
        { name: 'eyebrow', type: 'text', required: true, defaultValue: 'CYBERSECURITY + SOFTWARE' },
        {
          name: 'stackLine',
          type: 'text',
          required: true,
          defaultValue: 'TYPESCRIPT · NEXT.JS · NODE · DOCKER',
        },
        {
          name: 'name',
          type: 'text',
          required: true,
          defaultValue: 'Adewoyin Oladipupo-Usoro',
          admin: {
            description: 'The last word is rendered with the outlined-text treatment.',
          },
        },
        {
          name: 'lead',
          type: 'textarea',
          required: true,
          defaultValue:
            'Security is my background. Software is what I bring with it. I spent more than six years as a Security Engineer, the only one for more than 1,200 users and devices. I also design, build and deploy web and mobile products.',
        },
        {
          name: 'terminalLines',
          type: 'array',
          required: true,
          minRows: 1,
          fields: [
            { name: 'prompt', type: 'text', required: true },
            { name: 'output', type: 'text', required: true },
          ],
          defaultValue: [
            { prompt: 'whoami', output: 'adewoyin — cybersecurity + software, london' },
            { prompt: 'cat stack.txt', output: 'next.js · node · typescript · docker · mongodb' },
          ],
        },
        { name: 'primaryCtaLabel', type: 'text', required: true, defaultValue: 'SEE THE WORK' },
        { name: 'secondaryCtaLabel', type: 'text', required: true, defaultValue: 'CV (PDF)' },
        { name: 'statLocation', type: 'text', required: true, defaultValue: 'LONDON, UK' },
      ],
    },
    {
      name: 'ticker',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [{ name: 'message', type: 'text', required: true }],
      defaultValue: [
        { message: 'CYBERSECURITY + SOFTWARE' },
        { message: 'PASSED A CYBER ESSENTIALS PLUS AUDIT' },
        { message: 'INCIDENT RESPONSE AND THREAT MONITORING' },
      ],
    },
    {
      name: 'nav',
      type: 'group',
      fields: [
        {
          name: 'links',
          type: 'array',
          required: true,
          minRows: 1,
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'href', type: 'text', required: true },
          ],
          defaultValue: [
            { label: 'WORK', href: '/#work' },
            { label: 'STACK', href: '/#stack' },
            { label: 'WRITING', href: '/posts' },
            { label: 'CONTACT', href: '/contact' },
          ],
        },
        { name: 'ctaLabel', type: 'text', required: true, defaultValue: 'GET IN TOUCH' },
      ],
    },
    {
      name: 'contact',
      type: 'group',
      fields: [
        { name: 'email', type: 'email', required: true, defaultValue: 'adewoyin@aolausoro.tech' },
        { name: 'location', type: 'text', required: true, defaultValue: 'LONDON, UK' },
        {
          name: 'socialLinks',
          type: 'array',
          required: true,
          minRows: 1,
          fields: [
            {
              name: 'platform',
              type: 'select',
              required: true,
              options: [
                { label: 'GitHub', value: 'github' },
                { label: 'LinkedIn', value: 'linkedin' },
                { label: 'Stack Overflow', value: 'stackoverflow' },
                { label: 'Other', value: 'other' },
              ],
            },
            { name: 'url', type: 'text', required: true },
            { name: 'label', type: 'text', required: true },
          ],
          defaultValue: [
            {
              platform: 'github',
              url: 'https://github.com/nucternal18',
              label: 'GitHub',
            },
            {
              platform: 'linkedin',
              url: 'https://www.linkedin.com/in/adewoyin-oladipupo-usoro-267291100/',
              label: 'LinkedIn',
            },
            {
              platform: 'stackoverflow',
              url: 'https://stackoverflow.com/users/11582232/aolausoro',
              label: 'Stack Overflow',
            },
          ],
        },
      ],
    },
    {
      name: 'cta',
      type: 'group',
      fields: [
        { name: 'eyebrow', type: 'text', required: true, defaultValue: '05 / CONTACT' },
        {
          name: 'heading',
          type: 'text',
          required: true,
          defaultValue: 'Talk to me about security or software',
        },
        {
          name: 'body',
          type: 'textarea',
          required: true,
          defaultValue: "Email is the quickest route. Tell me what you're working on.",
        },
      ],
    },
    {
      name: 'footer',
      type: 'group',
      fields: [
        {
          name: 'bio',
          type: 'textarea',
          required: true,
          defaultValue: 'Adewoyin Oladipupo-Usoro — cybersecurity and software.',
        },
        {
          name: 'buttonLabel',
          type: 'text',
          required: true,
          defaultValue: 'START A CONVERSATION',
        },
        {
          name: 'colophon',
          type: 'text',
          required: true,
          defaultValue: 'NEXT.JS 16 · PAYLOAD CMS · DOCKER ON SELF-HOSTED',
        },
      ],
    },
    {
      name: 'security',
      type: 'group',
      fields: [
        { name: 'eyebrow', type: 'text', required: true, defaultValue: '02 / SECURITY' },
        { name: 'heading', type: 'text', required: true, defaultValue: 'Security' },
        {
          name: 'points',
          type: 'array',
          required: true,
          minRows: 1,
          fields: [{ name: 'text', type: 'text', required: true }],
          defaultValue: [
            { text: 'Passed a Cyber Essentials Plus audit' },
            { text: 'Incident response and threat monitoring' },
            { text: 'Firewalls, patching, vulnerability scanning and endpoint protection' },
            { text: 'Email filtering and phishing defence' },
            { text: 'Identity and access in Microsoft 365, Entra ID and Active Directory' },
          ],
        },
      ],
    },
    {
      name: 'sectionHeadings',
      type: 'group',
      fields: [
        {
          name: 'work',
          type: 'group',
          fields: [
            { name: 'eyebrow', type: 'text', required: true, defaultValue: '03 / FEATURED WORK' },
            { name: 'heading', type: 'text', required: true, defaultValue: 'Selected projects' },
            {
              name: 'description',
              type: 'text',
              required: true,
              defaultValue:
                'Published from Payload. Open any card for the full write-up, stack and screenshots.',
            },
          ],
        },
        {
          name: 'stack',
          type: 'group',
          fields: [
            { name: 'eyebrow', type: 'text', required: true, defaultValue: '04 / STACK' },
            { name: 'heading', type: 'text', required: true, defaultValue: 'What I work in' },
            {
              name: 'description',
              type: 'text',
              required: true,
              defaultValue: 'Grouped by layer. Bold means daily; the rest is working knowledge.',
            },
          ],
        },
        {
          name: 'writing',
          type: 'group',
          fields: [
            { name: 'eyebrow', type: 'text', required: true, defaultValue: 'WRITING' },
            {
              name: 'heading',
              type: 'text',
              required: true,
              defaultValue: 'Notes from the build',
            },
          ],
        },
        {
          name: 'search',
          type: 'group',
          fields: [{ name: 'heading', type: 'text', required: true, defaultValue: 'Search' }],
        },
        {
          name: 'contactPage',
          type: 'group',
          fields: [
            { name: 'eyebrow', type: 'text', required: true, defaultValue: 'CONTACT' },
            { name: 'heading', type: 'text', required: true, defaultValue: "Let's talk" },
            {
              name: 'body',
              type: 'textarea',
              required: true,
              defaultValue: 'Tell me about the security or software question you have.',
            },
          ],
        },
      ],
    },
  ],
}

export default SiteSettings
