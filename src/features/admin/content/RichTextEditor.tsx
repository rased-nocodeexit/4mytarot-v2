'use client'

import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Bold, Heading1, Heading2, Heading3, Image as ImageIcon, Italic, Link as LinkIcon, List, ListOrdered, Quote, Redo, Undo } from 'lucide-react'
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Button, Field, Input } from '../ui/controls'
import { Modal } from '../ui/dialog'
import { MediaPicker } from './MediaPicker'

/** Same URL rule as the server sanitizer (http(s), mailto, tel, relative, anchors). */
const SAFE_URL = /^(https?:|mailto:|tel:|\/(?!\/)|#|\.{1,2}\/)/i

// Editing surface = the public article typography (Lumen Prose), slightly denser.
const EDITOR_CLASS = cn(
  'min-h-[280px] px-4 py-5 text-[0.98rem] leading-[1.75] text-ink/90 outline-none sm:px-8 sm:py-7',
  '[&>*:first-child]:mt-0 [&_h1]:mt-8 [&_h1]:mb-3 [&_h1]:text-[2rem] [&_h1]:text-ink',
  '[&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-[1.6rem] [&_h2]:text-ink',
  '[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:text-ink',
  '[&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_li::marker]:text-accent',
  '[&_a]:font-semibold [&_a]:text-link [&_a]:underline [&_a]:decoration-accent/40 [&_a]:decoration-2 [&_strong]:font-bold [&_strong]:text-ink',
  '[&_blockquote]:my-5 [&_blockquote]:rounded-2xl [&_blockquote]:bg-accent-soft [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:font-serif [&_blockquote]:text-lg [&_blockquote]:text-ink',
  '[&_hr]:my-8 [&_hr]:border-line',
  '[&_img]:my-4 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-2xl [&_img]:ring-1 [&_img]:ring-line [&_img.ProseMirror-selectednode]:ring-2 [&_img.ProseMirror-selectednode]:ring-accent',
)

/**
 * Port of v1 components/admin/RichTextEditor (TipTap: headings 1–3, bold, italic, lists,
 * quote, link, image, undo/redo). v2: accessible toolbar (role="toolbar", arrow keys,
 * aria-label / aria-pressed), dialogs instead of window.prompt, image alt text and
 * "choose from library". `content` is the initial HTML — remount (key) to load another.
 */
export function RichTextEditor({
  content,
  onChange,
  label,
  className,
}: {
  content: string
  onChange: (html: string) => void
  /** Accessible name of the editing area. */
  label: string
  className?: string
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: false, underline: false }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { target: null, rel: null, class: null },
        isAllowedUri: (url) => SAFE_URL.test(url),
      }),
      Image.configure({ HTMLAttributes: { class: null } }),
    ],
    content,
    editorProps: {
      attributes: {
        class: EDITOR_CLASS,
        'aria-label': label,
        'aria-multiline': 'true',
        role: 'textbox',
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  })

  return (
    <div
      className={cn(
        'rounded-3xl bg-surface-raised shadow-[0_1px_2px_hsl(42_80%_9%/0.04)] ring-1 ring-line transition focus-within:ring-2 focus-within:ring-accent/55',
        className,
      )}
    >
      {editor ? <Toolbar editor={editor} /> : <div className="h-14 rounded-t-3xl border-b border-line bg-surface-sunken/50" aria-hidden />}
      <EditorContent editor={editor} />
    </div>
  )
}

function Toolbar({ editor }: { editor: Editor }) {
  const { t } = useI18n()
  const [dialog, setDialog] = useState<null | 'link' | 'image'>(null)
  const [url, setUrl] = useState('')
  const [alt, setAlt] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const formId = useId()

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h1: e.isActive('heading', { level: 1 }),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      bulletList: e.isActive('bulletList'),
      orderedList: e.isActive('orderedList'),
      blockquote: e.isActive('blockquote'),
      link: e.isActive('link'),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  })

  const openLink = () => {
    setUrl((editor.getAttributes('link').href as string | undefined) ?? '')
    setError(null)
    setDialog('link')
  }
  const openImage = () => {
    setUrl('')
    setAlt('')
    setError(null)
    setDialog('image')
  }

  const apply = (event: React.FormEvent) => {
    event.preventDefault()
    const value = url.trim()
    if (dialog === 'link') {
      // v1: empty URL removes the link.
      if (!value) editor.chain().focus().extendMarkRange('link').unsetLink().run()
      else if (!SAFE_URL.test(value)) return setError(t('adminv2.content.richText.invalidUrl'))
      else editor.chain().focus().extendMarkRange('link').setLink({ href: value }).run()
    } else if (dialog === 'image') {
      if (!value) return setDialog(null)
      if (!/^(https?:|\/(?!\/))/i.test(value)) return setError(t('adminv2.content.richText.invalidUrl'))
      editor
        .chain()
        .focus()
        .setImage({ src: value, alt: alt.trim() || undefined })
        .run()
    }
    setDialog(null)
  }

  // Arrow keys move between toolbar buttons (WAI-ARIA toolbar pattern).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    const buttons = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')]
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (index < 0) return
    e.preventDefault()
    const next =
      e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : (index + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length
    buttons[next]?.focus()
  }

  const chain = () => editor.chain().focus()

  return (
    <>
      <div
        role="toolbar"
        aria-label={t('adminv2.content.richText.toolbar')}
        onKeyDown={onKeyDown}
        className="sticky top-16 z-10 flex items-center gap-1.5 overflow-x-auto rounded-t-3xl border-b border-line bg-surface-raised/90 p-2 backdrop-blur-md [scrollbar-width:none] sm:flex-wrap sm:overflow-visible"
      >
        <Group>
          <Tool
            label={t('admin.richText.heading1')}
            pressed={state.h1}
            onClick={() => chain().toggleHeading({ level: 1 }).run()}
            title={t('adminv2.content.richText.h1Hint')}
          >
            <Heading1 aria-hidden />
          </Tool>
          <Tool label={t('admin.richText.heading2')} pressed={state.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
            <Heading2 aria-hidden />
          </Tool>
          <Tool label={t('admin.richText.heading3')} pressed={state.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
            <Heading3 aria-hidden />
          </Tool>
        </Group>
        <Group>
          <Tool label={t('admin.richText.bold')} pressed={state.bold} onClick={() => chain().toggleBold().run()}>
            <Bold aria-hidden />
          </Tool>
          <Tool label={t('admin.richText.italic')} pressed={state.italic} onClick={() => chain().toggleItalic().run()}>
            <Italic aria-hidden />
          </Tool>
        </Group>
        <Group>
          <Tool label={t('admin.richText.bulletList')} pressed={state.bulletList} onClick={() => chain().toggleBulletList().run()}>
            <List aria-hidden />
          </Tool>
          <Tool label={t('admin.richText.orderedList')} pressed={state.orderedList} onClick={() => chain().toggleOrderedList().run()}>
            <ListOrdered aria-hidden />
          </Tool>
          <Tool label={t('admin.richText.quote')} pressed={state.blockquote} onClick={() => chain().toggleBlockquote().run()}>
            <Quote aria-hidden />
          </Tool>
        </Group>
        <Group>
          <Tool label={t('admin.richText.link')} pressed={state.link} onClick={openLink} haspopup>
            <LinkIcon aria-hidden />
          </Tool>
          <Tool label={t('admin.richText.insertImage')} onClick={openImage} haspopup>
            <ImageIcon aria-hidden />
          </Tool>
        </Group>
        <span className="flex-1" />
        <Group>
          <Tool label={t('admin.richText.undo')} disabled={!state.canUndo} onClick={() => chain().undo().run()}>
            <Undo aria-hidden />
          </Tool>
          <Tool label={t('admin.richText.redo')} disabled={!state.canRedo} onClick={() => chain().redo().run()}>
            <Redo aria-hidden />
          </Tool>
        </Group>
      </div>

      <Modal
        open={dialog !== null}
        onOpenChange={(open) => !open && setDialog(null)}
        title={dialog === 'link' ? t('admin.richText.link') : t('admin.richText.insertImage')}
        description={dialog === 'link' ? t('admin.richText.linkPrompt') : t('admin.richText.imagePrompt')}
        size="sm"
        footer={
          <>
            {dialog === 'link' && state.link ? (
              <Button
                variant="ghost"
                className="mr-auto"
                onClick={() => {
                  editor.chain().focus().extendMarkRange('link').unsetLink().run()
                  setDialog(null)
                }}
              >
                {t('adminv2.content.richText.removeLink')}
              </Button>
            ) : null}
            <Button variant="outline" onClick={() => setDialog(null)}>
              {t('admin.common.cancel')}
            </Button>
            <Button type="submit" form={formId} variant="primary">
              {t('adminv2.content.richText.apply')}
            </Button>
          </>
        }
      >
        <form id={formId} onSubmit={apply} className="flex flex-col gap-3" noValidate>
          <Field label={t('adminv2.content.richText.url')} error={error}>
            <Input
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                setError(null)
              }}
              placeholder="https://…"
              autoFocus
              inputMode="url"
            />
          </Field>
          {dialog === 'image' ? (
            <>
              <Field label={t('adminv2.content.richText.alt')}>
                <Input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder={t('admin.media.altTextPlaceholder')} />
              </Field>
              <div>
                <Button size="sm" variant="secondary" onClick={() => setPickerOpen(true)}>
                  <ImageIcon aria-hidden />
                  {t('adminv2.content.picker.open')}
                </Button>
              </div>
              {/* Nested inside the dialog so Radix stacks the two layers correctly. */}
              <MediaPicker
                open={pickerOpen}
                onOpenChange={setPickerOpen}
                onPick={(item) => {
                  setUrl(item.url)
                  if (!alt && item.altText) setAlt(item.altText)
                  setError(null)
                }}
              />
            </>
          ) : null}
        </form>
      </Modal>
    </>
  )
}

function Tool({
  label,
  pressed,
  onClick,
  disabled,
  haspopup,
  title,
  children,
}: {
  label: string
  pressed?: boolean
  onClick: () => void
  disabled?: boolean
  haspopup?: boolean
  title?: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed === undefined ? undefined : pressed}
      aria-haspopup={haspopup ? 'dialog' : undefined}
      title={title ?? label}
      className={cn(
        'grid size-11 shrink-0 cursor-pointer place-items-center rounded-md text-ink-muted transition duration-150 sm:size-8 [&_svg]:size-4',
        'hover:bg-surface-raised hover:text-ink hover:shadow-[0_1px_2px_hsl(42_80%_9%/0.08)] focus-visible:outline-2 focus-visible:outline-offset-1 disabled:pointer-events-none disabled:opacity-35',
        pressed && 'bg-accent-soft text-accent ring-1 ring-accent/25 hover:bg-accent-soft hover:text-accent',
      )}
    >
      {children}
    </button>
  )
}

/** Segmented pill holding one group of related tools. */
function Group({ children }: { children: ReactNode }) {
  return <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-surface-sunken p-0.5 ring-1 ring-line">{children}</span>
}
