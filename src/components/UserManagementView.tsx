/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  UserPlus, 
  Shield, 
  ClipboardList, 
  Send, 
  Trash, 
  UserCheck2, 
  Mail, 
  BadgeAlert, 
  Lock, 
  Eye, 
  EyeOff, 
  Check, 
  Key 
} from 'lucide-react';
import { User, Role } from '../types';

interface UserManagementViewProps {
  users: User[];
  onAddUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
  onUpdateUserPassword?: (userId: string, newPass: string) => void;
}

// Utility to obtain short two-letter initials
const getInitials = (name: string): string => {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
};

export default function UserManagementView({ 
  users, 
  onAddUser, 
  onDeleteUser, 
  onUpdateUserPassword 
}: UserManagementViewProps) {
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('123');
  const [newRole, setNewRole] = useState<Role>('VENDEDOR');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Local states to handle inline password edits
  const [editingPasswords, setEditingPasswords] = useState<Record<string, string>>({});
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  const handlePasswordInputChange = (userId: string, value: string) => {
    setEditingPasswords(prev => ({
      ...prev,
      [userId]: value
    }));
  };

  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const handleSavePassword = (userId: string) => {
    const val = editingPasswords[userId];
    if (val === undefined) return;
    if (!val.trim()) {
      setError('La contraseña no puede estar vacía.');
      return;
    }
    
    if (onUpdateUserPassword) {
      onUpdateUserPassword(userId, val.trim());
      setSuccess(`La contraseña para el usuario ha sido actualizada con éxito.`);
      setTimeout(() => setSuccess(''), 4500);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!newUsername.trim() || !newName.trim() || !newEmail.trim()) {
      setError('Todos los campos son obligatorios para registrar al colaborador.');
      return;
    }

    if (users.some(u => u.username.toLowerCase() === newUsername.toLowerCase().trim())) {
      setError('El nombre de usuario ya se encuentra registrado.');
      return;
    }

    const newUser: User = {
      id: `USR-${Math.floor(10000 + Math.random() * 90000)}`,
      username: newUsername.trim().toLowerCase(),
      name: newName.trim(),
      email: newEmail.trim(),
      role: newRole,
      password: newPassword.trim() || '123'
    };

    onAddUser(newUser);
    setSuccess(`Usuario del colaborador "${newName}" registrado con éxito (rol: ${newRole}).`);
    
    // Clean fields
    setNewUsername('');
    setNewName('');
    setNewEmail('');
    setNewPassword('123');
  };

  return (
    <div className="space-y-6" id="user-management-container">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Gestión de Usuarios de Acceso</h2>
        <p className="text-slate-500 text-sm mt-1">Defina los límites de seguridad de su organización registrando cuentas de acceso ricas en privilegios fijos de planta.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Registration Form */}
        <div className="lg:col-span-4 bg-white border border-slate-150 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-slate-150 pb-3">
            <UserPlus className="w-4 h-4 text-[#FF6B00]" />
            Registrar Colaborador
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase" htmlFor="new-name">
                Nombre Completo
              </label>
              <input
                id="new-name"
                type="text"
                placeholder="ej. Eduardo Prada"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-205 rounded-lg text-xs outline-none focus:border-[#FF6B00]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase" htmlFor="new-email">
                Correo Electrónico
              </label>
              <input
                id="new-email"
                type="email"
                placeholder="eduardo.prada@primax.com.pe"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-205 rounded-lg text-xs outline-none focus:border-[#FF6B00]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase" htmlFor="new-username">
                Código de Usuario Access
              </label>
              <input
                id="new-username"
                type="text"
                placeholder="ej. eduardop"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-205 rounded-lg text-xs outline-none focus:border-[#FF6B00]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase" htmlFor="new-password-field">
                Contraseña Inicial
              </label>
              <div className="relative">
                <input
                  id="new-password-field"
                  type="text"
                  placeholder="ej. 123"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-205 rounded-lg text-xs outline-none focus:border-[#FF6B00] font-mono font-bold text-slate-800"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase" htmlFor="new-role">
                Rol Autorizado del Sistema
              </label>
              <select
                id="new-role"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as Role)}
                className="w-full px-3 py-1.5 bg-white border border-slate-205 rounded-lg text-xs font-bold text-slate-705"
              >
                <option value="ADMIN">Administrador (Acceso Total)</option>
                <option value="VENDEDOR">Vendedor (Ingreso Pedidos & Saldos)</option>
                <option value="TERMINAL">Terminal (Saldos & Cola atender)</option>
              </select>
            </div>

            {error && <p className="text-[11px] text-red-700 bg-red-50 p-2 rounded-lg font-medium border border-red-200">{error}</p>}
            {success && <p className="text-[11px] text-emerald-805 bg-emerald-50 p-2 rounded-lg font-bold border border-emerald-250">{success}</p>}

            <button
              type="submit"
              className="w-full py-2 bg-[#FF6B00] hover:bg-[#E65A00] text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-sm"
            >
              Registrar en Planta
            </button>
          </form>
        </div>

        {/* Existing Users Grid */}
        <div className="lg:col-span-8 bg-white border border-slate-150 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-4 border-b border-slate-150 pb-3 block">
            Colaboradores de Despacho Registrados ({users.length})
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {users.map((user) => {
              let labelClass = "";
              let labelText = "";

              if (user.role === 'ADMIN') {
                labelClass = "bg-red-50 text-red-700 border-red-200";
                labelText = "Administrador";
              } else if (user.role === 'VENDEDOR') {
                labelClass = "bg-amber-50 text-amber-700 border-amber-200";
                labelText = "Vendedor";
              } else {
                labelClass = "bg-cyan-50 text-cyan-700 border-cyan-200";
                labelText = "Operador Terminal";
              }

              const userInitials = getInitials(user.name);
              const customPasswordValue = editingPasswords[user.id] !== undefined 
                ? editingPasswords[user.id] 
                : (user.password || '123');

              const isChanged = editingPasswords[user.id] !== undefined && editingPasswords[user.id] !== (user.password || '123');

              return (
                <div 
                  key={user.id} 
                  className="bg-slate-50 border border-slate-150/80 p-4 rounded-xl flex flex-col justify-between gap-3 transition-colors hover:bg-slate-100/50"
                  id={`user-card-${user.username}`}
                >
                  <div className="flex items-start gap-3">
                    {/* Circle initials badge instead of raw Unsplash URL avatar */}
                    <div className="w-11 h-11 rounded-xl bg-[#003366]/5 border border-[#003366]/10 text-[#003366] flex items-center justify-center font-extrabold text-sm tracking-tight shrink-0">
                      {userInitials}
                    </div>
                    
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 truncate block pr-2" title={user.name}>
                          {user.name}
                        </span>
                        {user.id !== '1' && user.username !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => onDeleteUser(user.id)}
                            className="text-slate-400 hover:text-red-650 p-1 rounded-full hover:bg-red-50 cursor-pointer transition-colors"
                            title="Remover permisos de acceso"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1 text-[11px] text-slate-450 font-medium">
                        <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{user.email}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[10px] font-bold font-mono text-slate-550 lowercase tracking-wider bg-slate-200 py-0.5 px-2 rounded">
                          @{user.username}
                        </span>
                        <span className={`text-[9px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded border ${labelClass}`}>
                          {labelText}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Inline password editor for security logs */}
                  <div className="mt-2 pt-2 border-t border-slate-200/60" id={`password-section-${user.id}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5" />
                        Contraseña de Acceso
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 bg-white border border-slate-205 rounded-lg px-2 py-1 shadow-xs">
                      <input
                        type={visiblePasswords[user.id] ? "text" : "password"}
                        value={customPasswordValue}
                        onChange={(e) => handlePasswordInputChange(user.id, e.target.value)}
                        className="flex-1 bg-transparent border-none text-xs font-mono font-bold text-slate-800 outline-none p-0 focus:ring-0"
                        aria-label={`Contraseña para ${user.name}`}
                        placeholder="Contraseña"
                      />
                      
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility(user.id)}
                        className="p-1 text-slate-400 hover:bg-slate-50 rounded transition-colors cursor-pointer"
                        title={visiblePasswords[user.id] ? "Ocultar Contraseña" : "Ver Contraseña"}
                      >
                        {visiblePasswords[user.id] ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {isChanged && (
                        <button
                          type="button"
                          onClick={() => handleSavePassword(user.id)}
                          className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded border border-emerald-200 cursor-pointer flex items-center gap-1 font-bold text-[9px] transition-all uppercase"
                          title="Guardar cambio de contraseña"
                        >
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Guardar</span>
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
