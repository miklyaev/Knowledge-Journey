"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { User, Users, LogOut, ShieldCheck, FileBarChart2, Settings } from "lucide-react";

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

interface WindowProps {
	title: string;
	children: React.ReactNode;
	hideSidebar?: boolean;
	onClose?: () => void;
	fitContent?: boolean;
}

export const GnomeWindow: React.FC<WindowProps> = ({ title, children, hideSidebar, onClose, fitContent }) => {
	return (
		<div className="flex items-start justify-center gap-4 w-full max-w-7xl mx-auto animate-in fade-in zoom-in duration-300">
			{/* Основное окно */}
			<div
				className={cn(
					"gnome-window flex-grow flex flex-col relative",
					!fitContent && "max-h-[85vh]",
				)}
			>
				<div className="gnome-header shrink-0">
					<div className="flex gap-2 w-20">
						<div className="w-3 h-3 rounded-full bg-[#ff5f56] shadow-inner" />
						<div className="w-3 h-3 rounded-full bg-[#ffbd2e] shadow-inner" />
						<div className="w-3 h-3 rounded-full bg-[#27c93f] shadow-inner" />
					</div>
					<span className="text-lg font-semibold text-gray-600 truncate px-2">
						{title}
					</span>
					{onClose ? (
						<button
							onClick={onClose}
							className="flex w-20 justify-end text-gray-400 hover:text-gray-600 transition-colors"
							title="Закрыть"
						>
							✕
						</button>
					) : (
						<div className="w-20" />
					)}
				</div>
			<div
				className={cn("gnome-content bg-white flex-grow", !fitContent && "overflow-y-auto")}
			>
				{children}
			</div>
			</div>

			{/* Отдельный блок справа */}
			{!hideSidebar && (
			<aside className="w-64 bg-[#ebebeb]/90 backdrop-blur-md rounded-gnome shadow-gnome border border-gray-400/30 p-4 max-h-[85vh] overflow-y-auto shrink-0">
				<div className="space-y-6">
					<div>
						<div className="flex items-center gap-2 text-gray-500 mb-3">
							<User size={16} />
							<span className="text-xs font-bold uppercase tracking-wider">
								Текущий пользователь
							</span>
						</div>
						<CurrentUserDisplay />
					</div>
					<div>
						<div className="flex items-center gap-2 text-gray-500 mb-3">
							<Users size={16} />
							<span className="text-xs font-bold uppercase tracking-wider">
								Все пользователи
							</span>
						</div>
						<UsersList />
					</div>
				</div>
			</aside>
			)}
		</div>
	);
};

const CurrentUserDisplay = () => {
	const { user, logout } = useAuth();
	if (!user)
		return <div className="text-sm text-gray-400 italic">Не авторизован</div>;
	return (
		<div className="bg-white rounded-lg p-3 border border-gray-300 shadow-sm">
			<div className="flex items-center justify-between">
				<span className="font-bold text-ubuntu-orange">{user}</span>
				<button
					onClick={logout}
					className="text-gray-400 hover:text-red-500 transition-colors"
					title="Выйти"
				>
					<LogOut size={14} />
				</button>
			</div>
		</div>
	);
};

const UsersList = () => {
	const { allUsers, user } = useAuth();
	const [isAuthOpen, setIsAuthOpen] = useState(false);
	const [targetUser, setTargetUser] = useState("");

	const handleReportClick = (u: string) => {
		if (u === user) {
			window.location.href = "/successJournal";
		} else {
			setTargetUser(u);
			setIsAuthOpen(true);
		}
	};

	return (
		<>
			<div className="space-y-1">
				{allUsers.map((u) => (
					<div
						key={u}
						className={cn(
							"text-sm px-2 py-1 rounded flex items-center justify-between group",
							u === user
								? "bg-ubuntu-orange/10 text-ubuntu-orange font-medium"
								: "text-gray-600",
						)}
					>
						<div className="flex items-center gap-2">
							<div
								className={cn(
									"w-1.5 h-1.5 rounded-full",
									u === user ? "bg-ubuntu-orange" : "bg-gray-400",
								)}
							/>
							{u}
						</div>
						<button
							onClick={() => handleReportClick(u)}
							className="flex items-center gap-1 text-[10px] uppercase font-bold hover:underline"
							title="Открыть журнал успехов"
						>
							<FileBarChart2 size={12} />
							Отчёт
						</button>
					</div>
				))}
			</div>
			<AuthModal
				isOpen={isAuthOpen}
				onClose={() => setIsAuthOpen(false)}
				onSuccess={() => (window.location.href = "/successJournal")}
				title="Доступ к отчёту"
				initialNickname={targetUser}
			/>
		</>
	);
};
export const AuthModal: React.FC<{
	isOpen: boolean;
	onClose: () => void;
	onSuccess: () => void;
	title?: string;
	initialNickname?: string;
}> = ({
	isOpen,
	onClose,
	onSuccess,
	title = "Вход в систему обучения",
	initialNickname = "",
}) => {
		const [nickname, setNickname] = useState(initialNickname);
		const [password, setPassword] = useState("");
		const [description, setDescription] = useState("");
		const [needsDescription, setNeedsDescription] = useState(false);
		const [error, setError] = useState("");
		const { login } = useAuth();

		React.useEffect(() => {
			if (initialNickname) {
				setNickname(initialNickname);
			}
		}, [initialNickname]);

		React.useEffect(() => {
			if (isOpen) {
				setNeedsDescription(false);
				setDescription("");
				setError("");
				if (!initialNickname) {
					setNickname("");
					setPassword("");
				}
			}
		}, [isOpen, initialNickname]);

		if (!isOpen) return null;

		const handleSubmit = async (e: React.FormEvent) => {
			e.preventDefault();
			setError("");
			const result = await login(nickname, password, needsDescription ? description : undefined);

			if (result.requiresDescription) {
				setError("Такого пользователя в базе нет. Необходимо зарегистрироваться");
			} else if (result.success) {
				onSuccess();
				onClose();
			} else {
				setError(result.error || "Ошибка");
			}
		};

		return (
			<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
				<div className="gnome-window w-full max-w-md animate-in zoom-in duration-200">
					<div className="gnome-header flex h-[44px] items-center justify-between px-4">
						<div className="w-8" />
						<span className="text-sm font-bold text-gray-600">{needsDescription ? "Регистрация" : title}</span>
						<button
							onClick={onClose}
							className="flex w-8 justify-end text-gray-400 hover:text-gray-600"
						>
							✕
						</button>
					</div>
					<div className="bg-white p-4">
						<form onSubmit={handleSubmit} className="space-y-3">
							<div>
								<label className="block text-xs font-bold text-gray-500 uppercase mb-1">
									Аккаунт
								</label>
								<input
									type="text"
									value={nickname}
									onChange={(e) => setNickname(e.target.value)}
									className="w-full px-3 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-ubuntu-orange outline-none disabled:bg-gray-50 disabled:text-gray-500 text-sm"
									placeholder="Только буквы, без цифр в начале"
									required
									disabled={!!initialNickname && !needsDescription}
								/>
							</div>
							<div>
								<label className="block text-xs font-bold text-gray-500 uppercase mb-1">
									Пароль
								</label>
								<input
									type="password"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									className="w-full px-3 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-ubuntu-orange outline-none text-sm"
									required
								/>
							</div>

							{needsDescription && (
								<div className="animate-in fade-in slide-in-from-top-2 duration-300">
									<label className="block text-xs font-bold text-gray-500 uppercase mb-1">
										Описание (О себе)
									</label>
									<textarea
										value={description}
										onChange={(e) => setDescription(e.target.value)}
										className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-ubuntu-orange outline-none text-sm resize-none h-20"
										placeholder="Расскажите немного о себе, чтобы завершить регистрацию..."
										required
									/>
								</div>
							)}

							{error && (
								<div className="text-red-500 text-xs font-medium bg-red-50 p-2 rounded border border-red-100">
									{error === "Неверный пароль"
										? "Неверный пароль. Попробуйте другой никнейм или пароль."
										: error}
								</div>
							)}
							<button
								type="submit"
								className="w-full bg-ubuntu-orange text-white text-[12px] py-1.5 rounded-md hover:bg-[#ff632d] transition-colors shadow-md"
							>
								{needsDescription ? "Завершить регистрацию" : "Войти / Начать"}
							</button>
							<button
								type="button"
								onClick={() => {
									setNeedsDescription(!needsDescription);
									setDescription("");
									setError("");
								}}
								className="block w-full text-center text-sm text-ubuntu-orange underline hover:text-[#ff632d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-ubuntu-orange"
							>
								{needsDescription ? "Вернуться ко входу" : "Регистрация"}
							</button>
						</form>
					</div>
				</div>
			</div>
		);
	};
export const TopBar: React.FC = () => {
	const { user } = useAuth();
	const [isAuthOpen, setIsAuthOpen] = useState(false);
	const [authTarget, setAuthTarget] = useState<
		"/knowledgeJourney" | "/successJournal"
	>("/knowledgeJourney");

	const handleNavClick = (target: "/knowledgeJourney" | "/successJournal") => {
		if (user) {
			window.location.href = target;
		} else {
			setAuthTarget(target);
			setIsAuthOpen(true);
		}
	};

	return (
		<>
			<div className="gnome-top-bar">
				<div className="flex items-center gap-1 h-full">
					<Link
						href="/"
						className="hover:bg-white/10 px-3 py-1 rounded cursor-default transition-colors flex items-center gap-2"
					>
						<span className="font-bold">Главная</span>
					</Link>

					<button
						onClick={() => handleNavClick("/knowledgeJourney")}
						className="hover:bg-white/10 px-3 py-1 rounded cursor-default transition-colors flex items-center gap-2"
					>
						<span className="font-medium opacity-90">Маршрут обучения</span>
					</button>

					<button
						onClick={() => handleNavClick("/successJournal")}
						className="hover:bg-white/10 px-3 py-1 rounded cursor-default transition-colors flex items-center gap-2"
					>
						<span className="font-medium opacity-90">Журнал успехов</span>
					</button>

					<div className="relative group">
						<button
							className="hover:bg-white/10 px-3 py-1 rounded cursor-default transition-colors flex items-center gap-2"
						>
							<span className="font-medium opacity-90">Настройка</span>
						</button>
						<div className="absolute left-0 top-full pt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 hidden group-hover:block z-50">
							<Link
								href="/admin/sources"
								className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
							>
								<Settings size={14} />
								Привязка к источнику
							</Link>
						</div>
					</div>
				</div>

				<div className="absolute left-1/2 -translate-x-1/2 flex items-center h-full">
					<span className="text-xs font-bold">8 мая 15:40</span>
				</div>
				<div className="flex-grow" />
				<div className="flex items-center gap-4">
					{user && (
						<div className="flex items-center gap-2 px-2 py-0.5 bg-white/10 rounded text-xs">
							<ShieldCheck size={12} className="text-green-400" />
							<span>{user}</span>
						</div>
					)}
					<div className="flex gap-3 items-center opacity-90">
						<div className="flex gap-1">
							<div className="w-1 h-3 bg-white rounded-full" />
							<div className="w-1 h-3 bg-white rounded-full" />
							<div className="w-1 h-3 bg-white/30 rounded-full" />
						</div>
						<div
							className="w-4 h-4 bg-white rounded-sm"
							style={{ clipPath: "polygon(0 100%, 100% 100%, 100% 0)" }}
						/>
					</div>
				</div>
			</div>
			<AuthModal
				isOpen={isAuthOpen}
				onClose={() => setIsAuthOpen(false)}
				onSuccess={() => (window.location.href = authTarget)}
				title={
					authTarget === "/successJournal"
						? "Вход в журнал успехов"
						: "Вход в систему обучения"
				}
			/>{" "}
		</>
	);
};
