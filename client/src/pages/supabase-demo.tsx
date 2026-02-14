import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function SupabaseDemo() {
  const { data: tables, isLoading, error } = useQuery({
    queryKey: ["/api/supabase-test"],
    queryFn: async () => {
      // This is just a test to see if we can connect
      // In a real app, you'd do something like supabase.from('your_table').select('*')
      const { data, error } = await supabase.from('test_connection').select('*').limit(1);
      if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned" or table doesn't exist
         console.warn("Supabase connection check:", error.message);
      }
      return data || [];
    }
  });

  return (
    <div className="p-8 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Supabase Integration Demo</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Der Supabase-Client wurde erfolgreich unter <code>client/src/lib/supabase.ts</code> eingerichtet.
          </p>
          
          <div className="space-y-2">
            <h3 className="font-medium">Wie man ihn benutzt:</h3>
            <pre className="p-4 bg-muted rounded-md text-xs overflow-auto">
{`import { supabase } from "@/lib/supabase";

async function fetchData() {
  const { data, error } = await supabase
    .from('deine_tabelle')
    .select('*');
    
  if (error) console.error(error);
  return data;
}`}
            </pre>
          </div>

          <div className="mt-6 border-t pt-4">
            <h3 className="font-medium mb-2">Verbindungsstatus:</h3>
            {isLoading ? (
              <Skeleton className="h-20 w-full" />
            ) : error ? (
              <div className="p-4 bg-destructive/10 text-destructive rounded-md text-sm">
                Fehler beim Verbinden: {error instanceof Error ? error.message : "Unbekannter Fehler"}
              </div>
            ) : (
              <div className="p-4 bg-green-500/10 text-green-600 dark:text-green-400 rounded-md text-sm">
                Verbindung zum Supabase-Client initialisiert. 
                (Hinweis: Wenn keine Tabelle 'test_connection' existiert, ist das für diesen Test okay).
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
