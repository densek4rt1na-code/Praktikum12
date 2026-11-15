<?php

namespace Modules\UserManagement\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Dijaga oleh middleware role:admin pada route
    }

    public function rules(): array
    {
        $user = $this->route('user'); // null saat create, model User saat update
        $isUpdate = $user !== null;

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user?->id),
            ],
            'password' => [$isUpdate ? 'nullable' : 'required', 'string', 'min:8', 'confirmed'],
            'role' => ['required', Rule::in(['admin', 'user'])],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                $targetUser = $this->route('user');
                if (
                    $targetUser !== null &&
                    $targetUser->id === $this->user()?->id &&
                    $this->input('role') !== 'admin'
                ) {
                    $validator->errors()->add(
                        'role',
                        'Anda tidak dapat menurunkan role akun Anda sendiri.',
                    );
                }
            },
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah dipakai user lain.',
            'password.required' => 'Password wajib diisi.',
            'password.min' => 'Password minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
            'role.required' => 'Role wajib dipilih.',
            'role.in' => 'Role harus admin atau user.',
        ];
    }
}
