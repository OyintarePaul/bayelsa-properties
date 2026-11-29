'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { uploadTestPhoto, type UploadResult } from './actions'

type Attempt = { name: string; result: UploadResult }

const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(2)
const seconds = (ms: number) => (ms / 1000).toFixed(1)

export function UploadTestForm() {
  const [isPending, startTransition] = useTransition()
  const [attempts, setAttempts] = useState<Attempt[]>([])

  function handleSubmit(formData: FormData) {
    const file = formData.get('file')
    if (!(file instanceof File) || file.size === 0) return

    startTransition(async () => {
      try {
        const result = await uploadTestPhoto(formData)
        setAttempts((prev) => [{ name: file.name, result }, ...prev])
      } catch (err) {
        // Vercel rejects oversized bodies before our action runs.
        setAttempts((prev) => [
          {
            name: file.name,
            result: {
              ok: false,
              error:
                err instanceof Error
                  ? `Request failed: ${err.message}`
                  : 'Request failed before reaching the server.',
              ms: 0,
            },
          },
          ...prev,
        ])
      }
    })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload test</CardTitle>
          <CardDescription>
            Pick a JPG, PNG or WebP. Try one around 1 MB and one around 4 MB.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="file">Photo</Label>
              <Input
                id="file"
                name="file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
              />
            </div>
            <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
              {isPending ? 'Uploading…' : 'Upload to Media'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {attempts.map((attempt, i) => (
        <Alert
          key={i}
          variant={attempt.result.ok ? 'default' : 'destructive'}
        >
          <AlertTitle>
            {attempt.result.ok ? 'Uploaded' : 'Failed'}: {attempt.name}
          </AlertTitle>
          <AlertDescription>
            {attempt.result.ok
              ? `Media ID ${attempt.result.id} · ${mb(attempt.result.bytes)} MB · ${seconds(attempt.result.ms)}s`
              : `${attempt.result.error}${attempt.result.ms ? ` · ${seconds(attempt.result.ms)}s` : ''}`}
          </AlertDescription>
        </Alert>
      ))}
    </div>
  )
}
