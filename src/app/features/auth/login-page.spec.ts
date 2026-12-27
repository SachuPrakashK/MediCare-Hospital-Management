import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { signal } from '@angular/core';
import { AuthStore } from '../../core/auth/auth.store';
import { LoginPage } from './login-page';
import { LanguageService } from '../../core/i18n/language.service';

describe('LoginPage', () => {
  let fixture: ComponentFixture<LoginPage>;
  const auth = {
    loading: signal(false),
    error: signal<string | null>(null),
    login: vi.fn(async () => true),
  };
  const navigateByUrl = vi.fn();
  const language = {
    loading: signal(false),
    current: signal('en'),
    enabled: signal([
      {
        id: 'en',
        code: 'en',
        name: 'English',
        nativeName: 'English',
        enabled: true,
        translationCoverage: 100,
        isDefault: true,
      },
      {
        id: 'ar',
        code: 'ar',
        name: 'Arabic',
        nativeName: 'العربية',
        enabled: true,
        translationCoverage: 100,
        isDefault: false,
      },
      {
        id: 'hi',
        code: 'hi',
        name: 'Hindi',
        nativeName: 'हिन्दी',
        enabled: true,
        translationCoverage: 0,
        isDefault: false,
      },
    ]),
    selectPublic: vi.fn((code: string) => language.current.set(code)),
  };

  beforeEach(async () => {
    auth.login.mockClear();
    navigateByUrl.mockClear();
    language.current.set('en');
    language.selectPublic.mockClear();
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        { provide: AuthStore, useValue: auth },
        { provide: LanguageService, useValue: language },
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { data: {}, queryParamMap: { get: () => null } } },
        },
      ],
    }).compileComponents();
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockImplementation(navigateByUrl);
    fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();
  });

  it('renders the MediCare+ brand and accessible login fields', () => {
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.login-brand__logo')).not.toBeNull();
    expect(element.querySelector('.login-brand__logo')?.getAttribute('src')).toBe(
      'logo-full-light.svg',
    );
    expect(element.querySelector('.login-mobile-brand img')?.getAttribute('alt')).toContain(
      'Hospital Management System',
    );
    expect(element.querySelector('.login-brand')?.textContent).toContain('Smarter Healthcare');
    expect(element.querySelector('#login-email')?.getAttribute('placeholder')).toBe(
      'Enter your email address',
    );
    expect(element.querySelector('#login-password')?.getAttribute('placeholder')).toBe(
      'Enter your password',
    );
  });

  it('toggles password visibility without submitting the form', () => {
    const input = fixture.nativeElement.querySelector('#login-password') as HTMLInputElement;
    const toggle = fixture.nativeElement.querySelector('.password-toggle') as HTMLButtonElement;
    expect(input.type).toBe('password');
    toggle.click();
    fixture.detectChanges();
    expect(input.type).toBe('text');
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('routes guest visitors to the dedicated guest sign-in page', () => {
    const link = fixture.nativeElement.querySelector('.login-demo__link') as HTMLAnchorElement;

    expect(link.textContent?.replace(/\s+/g, ' ').trim()).toContain('Sign In as Guest');
    expect(link.getAttribute('href')).toBe('/auth/guest/login');
    expect(navigateByUrl).not.toHaveBeenCalled();
  });

  it('shows a single letter when closed and full enabled languages when open', () => {
    const element = fixture.nativeElement as HTMLElement;
    const selector = element.querySelector('.auth-language')!;
    const trigger = selector.querySelector('.auth-language__trigger') as HTMLButtonElement;
    expect(trigger.textContent?.trim()).toBe('E');
    expect(trigger.getAttribute('aria-label')).toBe('Select language: English');
    expect(selector.closest('.login-card__title-row')?.querySelector('h2')?.textContent).toBe(
      'Welcome Back',
    );
    trigger.click();
    fixture.detectChanges();
    const options = [...selector.querySelectorAll('[role="option"]')].map((option) =>
      option.textContent?.replace(/\s+/g, ' ').trim(),
    );

    expect(options).toEqual(['English', 'العربية', 'हिन्दी']);
    expect(selector.textContent).not.toContain('Language');
    expect(selector.querySelector('.auth-language__chevron')).not.toBeNull();
    (selector.querySelectorAll('[role="option"]')[1] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(language.selectPublic).toHaveBeenCalledWith('ar');
    expect(trigger.textContent?.trim()).toBe('ع');
    expect(trigger.getAttribute('aria-label')).toBe('Select language: العربية');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('moves focus through language options and restores it on Escape', () => {
    const selector = (fixture.nativeElement as HTMLElement).querySelector('.auth-language')!;
    const trigger = selector.querySelector<HTMLButtonElement>('.auth-language__trigger')!;
    const press = (element: Element, key: string) =>
      element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    trigger.focus();
    press(trigger, 'ArrowDown');
    fixture.detectChanges();
    const options = selector.querySelectorAll('[role="option"]');
    expect(document.activeElement).toBe(options[0]);
    press(options[0], 'ArrowDown');
    expect(document.activeElement).toBe(options[1]);
    press(options[1], 'End');
    expect(document.activeElement).toBe(options[2]);
    press(options[2], 'Escape');
    fixture.detectChanges();
    expect(document.activeElement).toBe(trigger);
    expect(selector.querySelector('[role="listbox"]')).toBeNull();
    language.current.set('hi');
    fixture.detectChanges();
    expect(trigger.textContent?.trim()).toBe('ह');
  });

  it('validates and submits valid credentials once', async () => {
    fixture.componentInstance.form.setValue({
      email: 'admin@medicare.test',
      password: 'Password123!',
      remember: true,
    });
    await fixture.componentInstance.submit();
    expect(auth.login).toHaveBeenCalledTimes(1);
    expect(navigateByUrl).toHaveBeenCalledWith('/dashboard');
  });
});
