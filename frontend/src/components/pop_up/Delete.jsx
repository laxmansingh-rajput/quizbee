import React from 'react'

const Delete = ({ isDeleteModalOpen, setIsDeleteModalOpen, toDelete, setUserInput }) => {
    return (
        <>
            {isDeleteModalOpen && (
                <div className="absolute h-[100vh] w-full right-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4 transition-all duration-300  ">
                    <div className="bg-card border border-border text-foreground rounded-2xl shadow-lift max-w-md w-full p-6 flex flex-col gap-6 text-center animate-in fade-in zoom-in duration-200 text-start -translate-y-20">
                        <div className="flex flex-col gap-2">
                            <h3 className="text-xl font-bold text-foreground font-display">Delete Quiz</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Are you sure you want to delete the quiz <span className="font-semibold text-foreground">"{toDelete}"</span>? This action cannot be undone.
                            </p>
                        </div>
                        <div className="flex gap-3 justify-end mt-2">
                            <button
                                onClick={() => {
                                    setIsDeleteModalOpen(false);
                                    setUserInput(false)
                                }}
                                className="px-4 py-2 rounded-xl text-sm font-semibold border border-border hover:bg-secondary text-muted-foreground hover:text-foreground transition-all duration-200 cursor-pointer shadow-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    setIsDeleteModalOpen(false);
                                    setUserInput(true)
                                }}
                                className="px-5 py-2 rounded-xl text-sm font-semibold bg-destructive hover:bg-destructive/90 text-destructive-foreground transition-all duration-200 cursor-pointer shadow-md"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default Delete
