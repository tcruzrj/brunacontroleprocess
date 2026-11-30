import { ProcessForm } from "@/components/ProcessForm";
import ProcessList from "@/components/ProcessList";
import Dashboard from "@/components/Dashboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth", { replace: true });
  };

  return (
    <div className="container mx-auto py-4 px-2 sm:px-4 md:px-6">
      <div className="flex items-center justify-between gap-2 mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Controle de Processos</h1>
        <Button variant="outline" size="sm" onClick={handleSignOut}>
          <LogOut className="h-4 w-4 mr-2" />
          Sair
        </Button>
      </div>
      <Tabs defaultValue="list" className="w-full">
        <TabsList className="mb-4 w-full justify-start overflow-x-auto">
          <TabsTrigger value="list">Processos</TabsTrigger>
          <TabsTrigger value="new">Novo Processo</TabsTrigger>
        </TabsList>
        <TabsContent value="list">
          <div className="space-y-4 sm:space-y-6">
            <Dashboard />
            <ProcessList />
          </div>
        </TabsContent>
        <TabsContent value="new">
          <ProcessForm />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Index;