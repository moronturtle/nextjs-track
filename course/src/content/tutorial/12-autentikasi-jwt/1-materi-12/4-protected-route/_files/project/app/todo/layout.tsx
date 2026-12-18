import type { ReactNode } from "react";
import GerbangLogin from "@/components/gerbang-login";
import { TodoProvider } from "@/contexts/todo-context";

export default function TodoLayout({ children }: { children: ReactNode }) {
  return (
    <GerbangLogin>
      <TodoProvider>{children}</TodoProvider>
    </GerbangLogin>
  );
}
