import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AppLanguage, LanguageService } from '../../core/i18n/language.service';
import { AppIcon } from '../../shared/components/icon/app-icon';

const preferredLanguages = ['en', 'ar', 'hi'];
const languagePriority = (code: string) => {
  const index = preferredLanguages.indexOf(code);
  return index === -1 ? preferredLanguages.length : index;
};

@Component({
  selector: 'app-auth-language-selector',
  imports: [AppIcon],
  templateUrl: './auth-language-selector.html',
  styleUrl: './auth-language-selector.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLanguageSelector {
  readonly language = inject(LanguageService);
  private readonly injector = inject(Injector);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly menu = viewChild<ElementRef<HTMLElement>>('menu');
  private readonly segmenter = new Intl.Segmenter();
  readonly open = signal(false);
  readonly options = computed(() =>
    [...this.language.enabled()].sort(
      (a, b) => languagePriority(a.code) - languagePriority(b.code),
    ),
  );
  readonly selected = computed(
    () => this.options().find((item) => item.code === this.language.current()) ?? this.options()[0],
  );
  readonly accessibleName = computed(() => {
    const item = this.selected();
    return item ? `Select language: ${item.nativeName}` : 'Select language';
  });

  abbreviation(item: AppLanguage) {
    const code = item.code.split('-')[0].toLowerCase();
    if (code === 'en') return 'E';
    if (code === 'ar') return 'ع';
    if (code === 'hi') return 'ह';
    const name = item.nativeName.trim() || item.name.trim() || item.code;
    const [first] = this.segmenter.segment(name);
    const letter = first?.segment ?? '—';
    const uppercase = letter.toUpperCase();
    const [upper] = this.segmenter.segment(uppercase);
    return upper?.segment === uppercase ? uppercase : letter;
  }

  toggle() {
    if (this.open()) this.close();
    else this.openMenu();
  }

  onTriggerKeydown(event: KeyboardEvent) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    this.openMenu(event.key === 'ArrowUp');
  }

  private openMenu(fromEnd = false) {
    if (this.language.loading() || this.language.enabled().length < 2) return;
    this.open.set(true);
    afterNextRender(
      () => {
        const menu = this.menu()?.nativeElement;
        if (!this.open() || !menu) return;
        const options = menu.querySelectorAll<HTMLButtonElement>('[role="option"]');
        const selected = menu.querySelector<HTMLButtonElement>('[aria-selected="true"]');
        (selected ?? options[fromEnd ? options.length - 1 : 0])?.focus();
      },
      { injector: this.injector },
    );
  }

  onMenuKeydown(event: KeyboardEvent) {
    const options = Array.from(
      this.menu()?.nativeElement.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [],
    );
    const index = options.findIndex((option) => option === event.target);
    let next: number;
    switch (event.key) {
      case 'ArrowDown':
        next = (index + 1) % options.length;
        break;
      case 'ArrowUp':
        next = (index - 1 + options.length) % options.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = options.length - 1;
        break;
      case 'Tab':
        // Let Tab continue in page order from the trigger instead of traversing the options.
        this.trigger().nativeElement.focus();
        this.close();
        return;
      default:
        return;
    }
    event.preventDefault();
    options[next]?.focus();
  }

  onFocusOut(event: FocusEvent) {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null))
      this.close();
  }

  select(code: string) {
    this.language.selectPublic(code);
    this.close();
    this.trigger().nativeElement.focus();
  }

  @HostListener('document:click')
  close() {
    this.open.set(false);
  }

  @HostListener('document:keydown.escape')
  closeOnEscape() {
    if (!this.open()) return;
    this.close();
    this.trigger().nativeElement.focus();
  }
}
