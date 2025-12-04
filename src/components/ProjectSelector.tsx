'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink, MapPin, Activity } from 'lucide-react';

interface Project {
    id: string;
    ref: string;
    name: string;
    organization_id: string;
    region: string;
    status: string;
}

interface ProjectSelectorProps {
    projects: Project[];
    selectedProject: string | null;
    onSelect: (projectRef: string) => void;
    loading?: boolean;
}

export default function ProjectSelector({
    projects,
    selectedProject,
    onSelect,
    loading = false,
}: ProjectSelectorProps) {
    if (loading) {
        return (
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground text-center">Loading your projects...</p>
                <div className="grid gap-4 md:grid-cols-2">
                    {[1, 2, 3].map((i) => (
                        <Card key={i} className="animate-pulse">
                            <CardHeader>
                                <div className="h-6 bg-muted rounded w-3/4 mb-2" />
                                <div className="h-4 bg-muted rounded w-1/2" />
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    if (projects.length === 0) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <div className="text-center space-y-4">
                        <p className="text-muted-foreground">No projects found in your Supabase account.</p>
                        <Button
                            onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
                            variant="outline"
                        >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Create a Project
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                Select the Supabase project you want to configure for webhook inspection:
            </p>
            <div className="grid gap-4 md:grid-cols-2">
                {projects.map((project) => (
                    <Card
                        key={project.id}
                        className={`cursor-pointer transition-all hover:shadow-md ${selectedProject === project.ref
                                ? 'ring-2 ring-primary border-primary'
                                : 'hover:border-primary/50'
                            }`}
                        onClick={() => onSelect(project.ref)}
                    >
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center justify-between">
                                {project.name}
                                {selectedProject === project.ref && (
                                    <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded">
                                        Selected
                                    </span>
                                )}
                            </CardTitle>
                            <CardDescription className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <MapPin className="h-3 w-3" />
                                    <span className="text-xs">{project.region}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Activity className="h-3 w-3" />
                                    <span className="text-xs capitalize">{project.status}</span>
                                </div>
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <code className="text-xs bg-muted px-2 py-1 rounded">{project.ref}</code>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
