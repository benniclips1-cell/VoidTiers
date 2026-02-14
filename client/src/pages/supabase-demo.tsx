import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function SupabaseDemo() {
  const { data: connectionStatus, isLoading } = useQuery({
    queryKey: ["/api/supabase-test"],
    queryFn: async () => {
      // Direct check of variables first
      const url = import.meta.env.VITE_SUPABASE_URL;
      const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (!url || !key) {
        throw new Error("Umgebungsvariablen fehlen im Browser");
      }

      // Try a simple ping or select
      const { error } = await supabase.from('player_ranks').select('id').limit(1);
      
      // If table doesn't exist, that's actually a successful connection to Supabase itself
      if (error && error.code === 'PGRST116') return { status: 'connected', detail: 'Verbunden (Tabelle leer)' };
      if (error && error.code === '42P01') return { status: 'connected', detail: 'Verbunden (Tabelle player_ranks fehlt noch)' };
      if (error) throw error;
      
      return { status: 'connected', detail: 'Vollständig verbunden und Tabelle gefunden' };
    },
    retry: false
  });

  return (
    <div className="p-8 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Supabase Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className={`h-3 w-3 rounded-full ${isLoading ? 'bg-yellow-500' : connectionStatus ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="font-medium">
                {isLoading ? "Prüfe Verbindung..." : connectionStatus ? "Verbunden" : "Verbindungsfehler"}
              </span>
            </div>

            {connectionStatus && (
              <p className="text-sm text-muted-foreground">
                {connectionStatus.detail}
              </p>
            )}

            <div className="p-4 bg-muted rounded-md">
              <p className="text-xs font-mono break-all">
                URL: {import.meta.env.VITE_SUPABASE_URL || "Nicht gesetzt"}
              </p>
            </div>

            <div className="pt-4 border-t">
              <h3 className="font-medium mb-2">Nächste Schritte:</h3>
              <ul className="list-disc list-inside text-sm space-y-1">
                <li>Stelle sicher, dass die Tabelle <code>player_ranks</code> in Supabase existiert.</li>
                <li>Füge Testdaten in Supabase hinzu.</li>
                <li>Die App wird versuchen, Daten automatisch von dort zu laden.</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
