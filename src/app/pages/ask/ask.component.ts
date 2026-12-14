import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DataService } from '../../core/data.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <main class="page-wrap max-w-6xl py-8 sm:py-10">
      <div class="mb-7">
        <p class="eyebrow">Share what you’re figuring out</p>
        <h1 class="mt-1 text-3xl font-bold">Ask a question</h1>
        <p class="mt-2 text-sm text-muted">The more specific you are, the better the answers.</p>
      </div>
      <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <form class="card space-y-5 p-5 sm:p-7" (ngSubmit)="publish()">
          <div>
            <label class="field-label" for="title">Title</label
            ><input
              id="title"
              name="title"
              class="field"
              [(ngModel)]="title"
              required
              minlength="5"
              maxlength="180"
              placeholder="Write it like a question"
            />
            <p class="mt-1.5 text-xs text-muted">At least 5 characters. Be clear and specific.</p>
          </div>
          <div>
            <label class="field-label" for="category">Category</label
            ><select id="category" name="category" class="field" [(ngModel)]="category">
              @for (item of categories; track item) {
                @if (item !== 'All') {
                  <option [value]="item">{{ item }}</option>
                }
              }
            </select>
          </div>
          <div>
            <label class="field-label" for="details">Details</label
            ><textarea
              id="details"
              name="details"
              class="field-area"
              [(ngModel)]="details"
              required
              minlength="10"
              placeholder="Say what you’ve already tried, your budget and your city or state."
            ></textarea>
            <p class="mt-1.5 text-xs text-muted">
              Give enough context for someone to offer practical help.
            </p>
          </div>
          <div>
            <div class="field-label">
              Images <span class="font-normal text-muted">(optional)</span>
            </div>
            <label
              class="flex cursor-pointer flex-wrap items-center gap-3 rounded-control border border-dashed border-muted-light p-4 hover:border-brand"
              ><input
                type="file"
                class="max-w-full text-sm"
                accept="image/*"
                multiple
                (change)="filesChanged($event)"
              /><span class="text-xs text-muted"
                >Each image can be up to 8 MB. Images upload to your API.</span
              ></label
            >
            @if (fileNames.length) {
              <p class="mt-2 text-xs text-muted">{{ fileNames.join(', ') }}</p>
            }
          </div>
          @if (error) {
            <p class="text-sm text-danger">{{ error }}</p>
          }
          <div class="flex flex-wrap justify-end gap-3 border-t border-line pt-5">
            <a routerLink="/" class="btn-secondary">Cancel</a
            ><button type="submit" class="btn-primary" [disabled]="busy">
              {{ busy ? 'Publishing…' : 'Publish question →' }}
            </button>
          </div>
        </form>
        <aside class="space-y-4">
          <div class="card p-5">
            <h2 class="font-display font-bold">Getting good answers</h2>
            <ul class="mt-3 space-y-3 text-sm leading-6 text-ink-soft">
              <li>• Ask one thing per question.</li>
              <li>• Give numbers when they matter: budget, dates, fees.</li>
              <li>• Say what you already tried.</li>
            </ul>
          </div>
          <div class="rounded-card border border-brand/15 bg-brand-pale p-5">
            <h2 class="font-display font-bold">Keep it safe</h2>
            <p class="mt-2 text-sm leading-6 text-ink-soft">
              Don’t post phone numbers, account numbers, or anyone’s home address. Posts that expose
              people may be hidden.
            </p>
          </div>
        </aside>
      </div>
    </main>
  `,
})
export class AskComponent {
  private readonly data = inject(DataService);
  private readonly router = inject(Router);
  readonly categories = this.data.categories;
  title = '';
  category = 'General';
  details = '';
  error = '';
  busy = false;
  fileNames: string[] = [];
  uploadedImages: string[] = [];

  async filesChanged(event: Event): Promise<void> {
    const files = Array.from((event.target as HTMLInputElement).files ?? []);
    this.fileNames = [];
    this.uploadedImages = [];
    this.error = '';
    const tooLarge = files.find(file => file.size > 8 * 1024 * 1024);
    if (tooLarge) {
      this.error = `${tooLarge.name} exceeds the 8 MB limit.`;
      return;
    }
    this.busy = true;
    try {
      for (const file of files) {
        this.fileNames.push(file.name);
        this.uploadedImages.push(await this.data.uploadImage(file));
      }
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Image upload failed.';
      this.uploadedImages = [];
    } finally {
      this.busy = false;
    }
  }

  async publish(): Promise<void> {
    if (this.title.trim().length < 5 || this.details.trim().length < 10) {
      this.error = 'Add a clear title and a little more detail before publishing.';
      return;
    }
    this.busy = true;
    this.error = '';
    try {
      const post = await this.data.createPost({
        title: this.title.trim(),
        category: this.category,
        content: this.details.trim(),
        images: this.uploadedImages,
      });
      await this.router.navigate(['/questions', post._id ?? post.id]);
    } catch (error) {
      const value = error as { error?: { message?: string }; message?: string };
      this.error = value.error?.message ?? value.message ?? 'Your question could not be published.';
    } finally {
      this.busy = false;
    }
  }
}
