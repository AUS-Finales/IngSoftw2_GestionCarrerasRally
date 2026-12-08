import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { RallyIcon } from '../../shared/rally-icon';

/** Saca puntos y espacios: "30.123.456" queda "30123456". */
function limpiarDni(valor: string): string {
  return valor.replace(/[.\s]/g, '');
}

/** El DNI tiene que tener 7 u 8 números (se aceptan puntos). */
function dniValido(control: AbstractControl<string>): ValidationErrors | null {
  const dni = limpiarDni(control.value ?? '');
  return dni === '' || /^\d{7,8}$/.test(dni) ? null : { dni: true };
}

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, RallyIcon],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly cargando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    dni: ['', [Validators.required, dniValido]],
    password: ['', Validators.required],
  });

  protected invalido(campo: 'dni' | 'password'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  protected ingresar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.error.set(null);

    const { dni, password } = this.form.getRawValue();
    this.authService.login({ usuario: limpiarDni(dni), password }).subscribe({
      next: () => this.router.navigate(['/admin']),
      error: (err: HttpErrorResponse | Error) => {
        this.cargando.set(false);
        if (!(err instanceof HttpErrorResponse)) {
          this.error.set(err.message);
        } else if (err.status === 401 || err.status === 400) {
          this.error.set(err.error?.error ?? 'DNI o contraseña incorrectos');
        } else {
          this.error.set('No se pudo iniciar sesión. Intentá de nuevo en unos segundos.');
        }
      },
    });
  }
}
